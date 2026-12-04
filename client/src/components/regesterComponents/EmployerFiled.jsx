import { useQuery } from "@apollo/client";
import { GET_JOB_FIELD } from "../../graphql/queries";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const fieldRow = "flex w-full items-center justify-between";
const h6 = "font-sans text-base font-semibold leading-normal";

function EmployerFiled({ states, setState, handleChange }) {
  const { data, loading } = useQuery(GET_JOB_FIELD, {
    variables: { jobField: states.jobFiled },
  });
  return (
    <>
      <div className={fieldRow}>
        <span className={`${h6} text-foreground`}>Employer Type :</span>
        <Select
          name="employerType"
          value={states.employer.employerType}
          onValueChange={(value) =>
            setState({
              ...states,
              employer: { ...states["employer"], employerType: value },
            })
          }
        >
          <SelectTrigger>
            <SelectValue className="font-sans text-base font-normal" />
          </SelectTrigger>
          <SelectContent className="[&_span]:font-sans [&_span]:font-normal">
            <SelectItem value="freelancer_hired">freelancer hired</SelectItem>
            <SelectItem value="Proprietor">Proprietor</SelectItem>
            <SelectItem value="administrator">administrator</SelectItem>
            <SelectItem value="businessman">businessman</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <br />
      <br />

      {states.employer.employerType !== "freelancer_hired" && (
        <>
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
              <br />
              <br />
              <div>
                <h5 className="font-sans text-2xl font-normal leading-[1.334] text-secondary">
                  organization :
                </h5>
                <br />
                <br />
                <Label className={`${fieldRow} gap-0`}>
                  <span className={`w-[15rem] ${h6}`}>name (*) :</span>
                  <Input
                    className="h-11 px-3.5 font-sans text-sm font-normal md:text-sm"
                    placeholder="enter your organization name"
                    name="organizationName"
                    onChange={(e) => handleChange(e, "organization")}
                    value={states?.organization?.organizationName || ""}
                  />
                </Label>
                <br />
                <Label className={`${fieldRow} gap-0`}>
                  <span className={`w-[15rem] ${h6}`}>description (*) :</span>
                  <Input
                    className="h-11 px-3.5 font-sans text-sm font-normal md:text-sm"
                    placeholder="enter description"
                    name="organizationDescription"
                    onChange={(e) => handleChange(e, "organization")}
                    value={states?.organization?.organizationDescription || ""}
                  />
                </Label>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
export default EmployerFiled;
