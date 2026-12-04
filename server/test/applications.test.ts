import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import PostModel from "../src/models/postAppReq.model";
import {
  clearDb,
  countPostWrites,
  createPost,
  createUser,
  exec,
  startDb,
  stopDb,
} from "./helpers";

const SEND = `
  mutation send($inputs: RequestInput!) {
    sendRequest(inputs: $inputs) { success message }
  }`;
const UPDATE = `
  mutation update($inputs: UpdateRequestInput!) {
    updateRequest(inputs: $inputs) { success }
  }`;
const DELETE = `
  mutation del($input: deleteRequestInput!) {
    deleteRequest(input: $input) { success }
  }`;
const TOGGLE = `mutation toggle($postId: ID!) { togglePostStatus(postId: $postId) }`;

const APPLICANT_FIELDS = `
  _id firstName lastName email adress ipAdrresses phone { number }`;
const POST_WITH_REQUESTS = `
  query post($id: ID!) {
    gePostById(id: $id) {
      _id
      employer { _id email }
      requests { _id body createdAt jobSekeer { ${APPLICANT_FIELDS} } }
    }
  }`;

const send = (token: string, PostId: string, body = "I would love to join") =>
  exec(SEND, { inputs: { PostId, body } }, token);

const storedRequests = async (postId: string) =>
  (await PostModel.findById(postId).lean())!.requests ?? [];

const errorMessage = (res: { errors?: readonly { message: string }[] }) =>
  res.errors?.[0]?.message ?? "";

before(startDb);
after(stopDb);
beforeEach(clearDb);

describe("sendRequest", () => {
  it("stores exactly one application per call (no double write)", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id);

    let res: any;
    const writes = await countPostWrites(async () => {
      res = await send(seeker.token, String(post._id), "  I would love to join  ");
    });

    assert.equal(res.errors, undefined);
    assert.equal(res.data.sendRequest.success, true);
    assert.equal(writes, 1, "the mutation must hit the database once");
    const requests = await storedRequests(String(post._id));
    assert.equal(requests.length, 1);
    assert.equal(requests[0].jobSekeer, seeker.id);
    assert.equal(requests[0].body, "I would love to join", "message is stored trimmed");
    assert.ok(requests[0].createdAt instanceof Date, "timestamps are still set");
  });

  it("returns an error instead of crashing the process when the save fails", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    // corrupt document: `requests` is not an array, so MongoDB rejects the $push
    const { insertedId } = await PostModel.collection.insertOne({
      employer: employer.id,
      title: "broken",
      body: "broken",
      state: "Alger",
      jobSekeerType: "employee",
      close: false,
      requests: "not-an-array",
    });

    const crashes: unknown[] = [];
    const onCrash = (e: unknown) => crashes.push(e);
    process.on("uncaughtException", onCrash);
    try {
      const res = await send(seeker.token, String(insertedId));
      await new Promise((r) => setTimeout(r, 200)); // give a stray callback time to blow up
      assert.ok(res.errors?.length, "the failure is reported to the caller");
      assert.equal(res.data, null);
    } finally {
      process.off("uncaughtException", onCrash);
    }
    assert.deepEqual(crashes, [], "no uncaught exception");
  });

  it("rejects applications to a closed post, and accepts them again once reopened", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id, { close: true });

    const res = await send(seeker.token, String(post._id));
    assert.match(errorMessage(res), /closed/);
    assert.equal(res.errors?.[0]?.extensions?.code, "BAD_USER_INPUT");
    assert.equal((await storedRequests(String(post._id))).length, 0);

    // the real "close/open" toggle used by the UI
    await exec(TOGGLE, { postId: String(post._id) }, employer.token);
    const reopened = await send(seeker.token, String(post._id));
    assert.equal(reopened.errors, undefined);
    assert.equal((await storedRequests(String(post._id))).length, 1);

    await exec(TOGGLE, { postId: String(post._id) }, employer.token);
    const other = await createUser("jobSekeer");
    assert.match(errorMessage(await send(other.token, String(post._id))), /closed/);
    assert.equal((await storedRequests(String(post._id))).length, 1);
  });

  it("rejects a second application from the same job seeker", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id);

    assert.equal((await send(seeker.token, String(post._id))).errors, undefined);
    const again = await send(seeker.token, String(post._id), "another message");
    assert.match(errorMessage(again), /already applied/);
    assert.equal((await storedRequests(String(post._id))).length, 1);
  });

  it("stores a single application when the same job seeker sends many at once", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id);

    const results = await Promise.all(
      Array.from({ length: 8 }, () => send(seeker.token, String(post._id)))
    );
    assert.equal(results.filter((r) => !r.errors).length, 1);
    assert.equal((await storedRequests(String(post._id))).length, 1);
  });

  it("still lets different job seekers apply to the same post", async () => {
    const employer = await createUser("employer");
    const post = await createPost(employer.id);
    for (let i = 0; i < 3; i += 1) {
      const seeker = await createUser("jobSekeer");
      assert.equal((await send(seeker.token, String(post._id))).errors, undefined);
    }
    assert.equal((await storedRequests(String(post._id))).length, 3);
  });

  it("lets a job seeker apply again after withdrawing", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id);
    await send(seeker.token, String(post._id));
    const [request] = await storedRequests(String(post._id));

    const withdrawn = await exec(
      DELETE,
      { input: { PostId: String(post._id), requestId: String(request._id) } },
      seeker.token
    );
    assert.equal(withdrawn.errors, undefined);
    assert.equal((await storedRequests(String(post._id))).length, 0);
    assert.equal((await send(seeker.token, String(post._id))).errors, undefined);
  });

  for (const body of ["", "   ", "\n\t "]) {
    it(`rejects an empty message (${JSON.stringify(body)})`, async () => {
      const employer = await createUser("employer");
      const seeker = await createUser("jobSekeer");
      const post = await createPost(employer.id);

      const res = await send(seeker.token, String(post._id), body);
      assert.match(errorMessage(res), /cannot be empty/);
      assert.equal(res.errors?.[0]?.extensions?.code, "BAD_USER_INPUT");
      assert.equal((await storedRequests(String(post._id))).length, 0);
    });
  }

  it("reports an unknown post", async () => {
    const seeker = await createUser("jobSekeer");
    const missing = await send(seeker.token, "64b000000000000000000000");
    assert.match(errorMessage(missing), /post not found/);
    const invalid = await send(seeker.token, "not-an-id");
    assert.match(errorMessage(invalid), /post not found/);
  });
});

describe("updateRequest / deleteRequest", () => {
  it("cannot blank out an existing application", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id);
    await send(seeker.token, String(post._id), "original");
    const [request] = await storedRequests(String(post._id));
    const inputs = { PostId: String(post._id), requestId: String(request._id) };

    const blank = await exec(UPDATE, { inputs: { ...inputs, body: "   " } }, seeker.token);
    assert.match(errorMessage(blank), /cannot be empty/);
    assert.equal((await storedRequests(String(post._id)))[0].body, "original");

    const ok = await exec(UPDATE, { inputs: { ...inputs, body: " edited " } }, seeker.token);
    assert.equal(ok.errors, undefined);
    assert.equal((await storedRequests(String(post._id)))[0].body, "edited");
  });

  it("the post owner can still remove an application", async () => {
    const employer = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(employer.id);
    await send(seeker.token, String(post._id));
    const [request] = await storedRequests(String(post._id));

    const res = await exec(
      DELETE,
      { input: { PostId: String(post._id), requestId: String(request._id) } },
      employer.token
    );
    assert.equal(res.errors, undefined);
    assert.equal((await storedRequests(String(post._id))).length, 0);
  });
});

describe("who can see applications", () => {
  const setup = async () => {
    const owner = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(owner.id);
    await send(seeker.token, String(post._id), "hire me");
    return { owner, seeker, post, postId: String(post._id) };
  };

  it("the post owner sees the applications, with the applicant's contact details", async () => {
    const { owner, seeker, postId } = await setup();
    const res: any = await exec(POST_WITH_REQUESTS, { id: postId }, owner.token);

    assert.equal(res.errors, undefined);
    const [request] = res.data.gePostById.requests;
    assert.equal(res.data.gePostById.requests.length, 1);
    assert.equal(request.body, "hire me");
    assert.equal(request.jobSekeer._id, seeker.id);
    assert.equal(request.jobSekeer.firstName, seeker.user.firstName);
    assert.equal(request.jobSekeer.email, seeker.user.email);
    assert.equal(request.jobSekeer.phone.number, seeker.user.phone.number);
    assert.equal(request.jobSekeer.adress, seeker.user.adress);
    assert.equal(request.jobSekeer.ipAdrresses, null, "IP addresses are never shared");
  });

  const outsiders: [string, () => Promise<string | undefined>][] = [
    ["an anonymous visitor", async () => undefined],
    ["another job seeker", async () => (await createUser("jobSekeer")).token],
    ["another employer", async () => (await createUser("employer")).token],
    ["a caller with an invalid token", async () => "not.a.valid.token"],
  ];
  for (const [who, tokenFor] of outsiders) {
    it(`${who} sees no applications on the post page`, async () => {
      const { postId } = await setup();
      const res: any = await exec(POST_WITH_REQUESTS, { id: postId }, await tokenFor());
      assert.equal(res.errors, undefined);
      assert.equal(res.data.gePostById._id, postId, "the post itself stays public");
      assert.deepEqual(res.data.gePostById.requests, []);
    });
  }

  it("the applicant does not see the post's applications either (owner only)", async () => {
    const { seeker, postId } = await setup();
    const res: any = await exec(POST_WITH_REQUESTS, { id: postId }, seeker.token);
    assert.deepEqual(res.data.gePostById.requests, []);
  });

  it("post lists do not leak applications either", async () => {
    const { owner, postId } = await setup();
    const list = `requests { _id body jobSekeer { _id email } }`;
    const all: any = await exec(`{ getAllPosts(filter: {}) { _id ${list} } }`);
    const byUser: any = await exec(
      `query q($id: ID!) { getPostsByUserId(id: $id) { _id ${list} } }`,
      { id: owner.id }
    );
    assert.equal(all.errors, undefined);
    assert.equal(byUser.errors, undefined);
    assert.deepEqual(all.data.getAllPosts.map((p: any) => p.requests), [[]]);
    assert.deepEqual(byUser.data.getPostsByUserId.map((p: any) => p.requests), [[]]);

    // ...while the owner's own list still includes them
    const mine: any = await exec(`{ getMyPosts { _id ${list} } }`, {}, owner.token);
    assert.equal(mine.data.getMyPosts[0]._id, postId);
    assert.equal(mine.data.getMyPosts[0].requests.length, 1);
  });
});

describe("job seekers' private data on user queries", () => {
  const PRIVATE = `email adress ipAdrresses phone { number }`;
  const BY_ID = `query u($id: ID!) { getUserById(id: $id) { _id firstName ${PRIVATE} } }`;

  const hidden = (user: any) => {
    assert.equal(user.email, null);
    assert.equal(user.adress, null);
    assert.equal(user.phone, null);
    assert.equal(user.ipAdrresses, null);
  };

  it("is hidden from anonymous visitors, other job seekers and unrelated employers", async () => {
    const seeker = await createUser("jobSekeer");
    for (const token of [
      undefined,
      (await createUser("jobSekeer")).token,
      (await createUser("employer")).token,
    ]) {
      const res: any = await exec(BY_ID, { id: seeker.id }, token);
      assert.equal(res.errors, undefined);
      assert.equal(res.data.getUserById.firstName, seeker.user.firstName, "public profile");
      hidden(res.data.getUserById);
    }

    const list: any = await exec(
      `{ getUsers(filter: { userType: jobSekeer }) { _id ${PRIVATE} } }`
    );
    assert.equal(list.errors, undefined);
    list.data.getUsers.forEach(hidden);
  });

  it("is visible to the job seeker themself", async () => {
    const seeker = await createUser("jobSekeer");
    const res: any = await exec(`{ getMyInfo { _id ${PRIVATE} } }`, {}, seeker.token);
    assert.equal(res.errors, undefined);
    assert.equal(res.data.getMyInfo.email, seeker.user.email);
    assert.equal(res.data.getMyInfo.phone.number, seeker.user.phone.number);
    assert.equal(res.data.getMyInfo.adress, seeker.user.adress);
    assert.deepEqual([...res.data.getMyInfo.ipAdrresses], ["10.0.0.1/32"]);
  });

  it("contact details (not IP) are visible to an employer the job seeker applied to", async () => {
    const owner = await createUser("employer");
    const seeker = await createUser("jobSekeer");
    const post = await createPost(owner.id);
    await send(seeker.token, String(post._id));

    const res: any = await exec(BY_ID, { id: seeker.id }, owner.token);
    assert.equal(res.errors, undefined);
    assert.equal(res.data.getUserById.email, seeker.user.email);
    assert.equal(res.data.getUserById.phone.number, seeker.user.phone.number);
    assert.equal(res.data.getUserById.adress, seeker.user.adress);
    assert.equal(res.data.getUserById.ipAdrresses, null);
  });

  it("an employer's contact email stays public (shown on job posts), their IP does not", async () => {
    const employer = await createUser("employer");
    const post = await createPost(employer.id);
    const res: any = await exec(
      `query p($id: ID!) { gePostById(id: $id) { employer { email ipAdrresses } } }`,
      { id: String(post._id) }
    );
    assert.equal(res.errors, undefined);
    assert.equal(res.data.gePostById.employer.email, employer.user.email);
    assert.equal(res.data.gePostById.employer.ipAdrresses, null);
  });
});
