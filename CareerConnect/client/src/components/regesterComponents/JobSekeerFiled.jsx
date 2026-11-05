import { useQuery } from "@apollo/client";
import { GET_JOB_FIELD } from "../../graphql/queries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const fieldRow = "flex w-full items-center justify-between";
const h6 = "font-sans text-base font-semibold leading-normal";

function JobSekeerFiled({ states, setState, handleChange }) {
  const { data, loading } = useQuery(GET_JOB_FIELD, {
    variables: { jobField: states.jobFiled },
  });
  return (
    <>
      <h6 className={`${fieldRow} ${h6} text-primary`}>job sekeer filed</h6>
      <div className={fieldRow}>
        <span className={`${h6} text-foreground`}>User Type :</span>
        <Select
          name="type"
          value={states.jobSekeer.type}
          onValueChange={(value) =>
            handleChange({ target: { name: "type", value } }, "jobSekeer")
          }
        >
          <SelectTrigger>
            <SelectValue className="font-sans text-base font-normal" />
          </SelectTrigger>
          <SelectContent className="[&_span]:font-sans [&_span]:font-normal">
            <SelectItem value="employee">employer</SelectItem>
            <SelectItem value="freelancer">freelancer</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <br />
      <br />
      {loading && "loading ...."}
      {!loading && (
        <>
          <div className={fieldRow}>
            <span className={`${h6} text-foreground`}>job field :</span>
            <Select
              name="jobFiled"
              value={states.jobFiled}
              onValueChange={(value) =>
                setState((p) => ({ ...p, jobFiled: value }))
              }
            >
              <SelectTrigger>
                <SelectValue className="font-sans text-base font-normal" />
              </SelectTrigger>
              <SelectContent className="[&_span]:font-sans [&_span]:font-normal">
                {data &&
                  data?.getAllJobsField?.map((field) => (
                    <SelectItem key={field} value={field}>
                      {field}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className={fieldRow}>
            <span className={`${h6} text-foreground`}>jobs</span>
            <Select
              value={states.jobSekeer.jobs || data.jobAccordingField[0]}
              onValueChange={(value) =>
                setState((p) => ({
                  ...p,
                  jobSekeer: { ...states["jobSekeer"], jobs: value },
                }))
              }
            >
              <SelectTrigger>
                <SelectValue className="font-sans text-base font-normal" />
              </SelectTrigger>
              <SelectContent className="[&_span]:font-sans [&_span]:font-normal">
                {data?.jobAccordingField?.map((field) => (
                  <SelectItem key={field} value={field}>
                    {field}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}
    </>
  );
}

export default JobSekeerFiled;
