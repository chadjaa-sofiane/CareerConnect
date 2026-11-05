import { Button } from "@/components/ui/button";

function AboutUserField({ children, handleBack, handleNext }) {
  return (
    <>
      <form className="flex flex-col justify-center p-8">{children}</form>
      <br />
      <br />
      <div className="px-[1.5em]">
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
          onClick={() => {
            handleNext();
          }}
          size="lg"
        >
          next
        </Button>
      </div>
    </>
  );
}

export default AboutUserField;
