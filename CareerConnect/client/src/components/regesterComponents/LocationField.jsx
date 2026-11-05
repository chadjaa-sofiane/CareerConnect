import { gql, useQuery } from "@apollo/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function LocationField({ states, handleChange, handleBack, handleNext }) {
  const { data, loading } = useQuery(
    gql`
      query {
        getAllStates
      }
    `
  );
  if (loading) return "loading...";
  return (
    <>
      <form className="flex flex-col justify-center p-16">
        <Label className="flex w-full items-center justify-between gap-0">
          <span className="w-[10rem] font-sans text-base font-semibold leading-normal">adress (*) :</span>
          <Input
            className="h-11 px-3.5 font-sans text-sm font-normal md:text-sm"
            placeholder="enter your adress"
            name="adress"
            onChange={handleChange}
            value={states.adress}
          />
        </Label>
        <br />
        <br />
        <div className="flex w-full items-center justify-between">
          <span className="font-sans text-base font-semibold leading-normal text-foreground">
            State :
          </span>
          <Select
            name="state"
            value={states.state}
            onValueChange={(value) =>
              handleChange({ target: { name: "state", value } })
            }
          >
            <SelectTrigger>
              <SelectValue className="font-sans text-base font-normal" />
            </SelectTrigger>
            <SelectContent className="[&_span]:font-sans [&_span]:font-normal">
              {data &&
                data?.getAllStates?.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <br /> <br />
      </form>
      <div className="px-[3em]">
        <Button
          onClick={handleBack}
          disabled={true}
          variant="secondary"
          size="lg"
          className="uppercase disabled:bg-[rgba(0,0,0,0.12)] disabled:text-[rgba(0,0,0,0.26)] disabled:opacity-100 disabled:shadow-none"
        >
          Back
        </Button>
        <Button
          className="float-right uppercase"
          onClick={handleNext}
          size="lg"
        >
          next
        </Button>
      </div>
    </>
  );
}

export default LocationField;
