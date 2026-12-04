import { Button } from "@/components/ui/button";

function UserTypeField({
  states,
  setState,
  handleChange,
  handleBack,
  handleNext,
}) {
  function getNext() {
    handleNext();
    if (states.userType === "jobSekeer") {
      const userData = states;
      delete userData.employer;
      setState({ ...userData, jobSekeer: { type: "employee", jobs: "" } });
      return;
    }
    const userData = states;
    delete userData.jobSekeer;
    setState({ ...userData, employer: { employerType: "freelancer_hired" } });
  }
  return (
    <>
      <h4 className="text-center font-sans text-[2.125rem] font-normal leading-[1.235]">
        specific user type
      </h4>
      <br />
      <br />
      <div className="flex justify-around">
        <label className="cursor-pointer text-center" htmlFor="employer">
          <Button
            asChild
            variant={states.userType === "employer" ? "default" : "outline"}
            size="lg"
            className={
              states.userType === "employer"
                ? "uppercase"
                : "border-primary/50 bg-transparent uppercase text-primary hover:border-primary hover:bg-primary/5 hover:text-primary"
            }
          >
            <span>Employer</span>
          </Button>
        </label>
        <input
          hidden
          type="radio"
          name="userType"
          value="employer"
          id="employer"
          onChange={handleChange}
        />
        <label className="cursor-pointer text-center" htmlFor="jobSekeer">
          <Button
            asChild
            variant={states.userType === "jobSekeer" ? "default" : "outline"}
            size="lg"
            className={
              states.userType === "jobSekeer"
                ? "uppercase"
                : "border-primary/50 bg-transparent uppercase text-primary hover:border-primary hover:bg-primary/5 hover:text-primary"
            }
          >
            <span>Job Sekeer</span>
          </Button>
        </label>
        <input
          hidden
          type="radio"
          name="userType"
          value="jobSekeer"
          id="jobSekeer"
          onChange={handleChange}
        />
      </div>
      <br />
      <br />
      <br />

      <div className="px-[3em]">
        <Button
          onClick={handleBack}
          disabled={false}
          variant="secondary"
          size="lg"
          className="uppercase"
        >
          Back
        </Button>
        <Button
          className="float-right uppercase"
          onClick={getNext}
          size="lg"
        >
          next
        </Button>
      </div>
    </>
  );
}

export default UserTypeField;
