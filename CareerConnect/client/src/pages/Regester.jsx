import { useMemo, useState } from "react";
import { useForm, useLogAuth } from "../lib/hooks";
import { REGESTER } from "../graphql/mutations";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import ColorlibStepIcon from "../components/regesterComponents/ColorlibStepIcon";
import UserForm from "../components/regesterComponents/UserForm";
import LocationField from "../components/regesterComponents/LocationField";
import AboutUserField from "../components/regesterComponents/AboutUserField";
import EmployerFiled from "../components/regesterComponents/EmployerFiled";
import JobSekeerFiled from "../components/regesterComponents/JobSekeerFiled";
import UserTypeField from "../components/regesterComponents/UserTypeField";

const colorlibGradient =
  "bg-[linear-gradient(95deg,rgb(242,113,33)_0%,rgb(233,64,87)_50%,rgb(138,35,135)_100%)]";

function getSteps() {
  return ["Location Filed", "useType ", "About User", "Create a user"];
}

const initialState = {
  provider: "regular",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  description: "",
  borthDate: "",
  gender: "male",
  phone: {
    number: "",
    visible: false,
  },
  state: "Oran",
  adress: "",
  userType: "employer",
  jobFiled: "Architecture_engineering",
};

function Regester() {
  const getInitialState = useMemo(() => initialState, []);
  const [userData, setUserData, setState] = useForm(getInitialState);
  const [activeStep, setActiveStep] = useState(0);
  const [errors, setErrors] = useState({});
  const steps = useMemo(() => getSteps(), []);
  const { submit } = useLogAuth(REGESTER, userData, setErrors);
  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };
  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Card className="my-14 block rounded-2xl p-6 shadow-md sm:p-8">
        <h5 className="text-center font-sans text-2xl font-bold tracking-tight text-foreground">
          Create your account
        </h5>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          A few quick steps and you are in
        </p>
        {/* stepper (alternative label layout) */}
        <div className="flex items-start p-6">
          {steps.map((label, index) => {
            const active = index === activeStep;
            const completed = index < activeStep;
            return (
              <div key={label} className="relative flex-1 px-2">
                {index !== 0 && (
                  <div className="absolute top-[22px] right-[calc(50%+20px)] left-[calc(-50%+20px)]">
                    <span
                      className={cn(
                        "block h-[3px] rounded-[1px] border-0 bg-[#eaeaf0]",
                        (active || completed) && colorlibGradient
                      )}
                    />
                  </div>
                )}
                <div className="flex flex-col items-center">
                  <ColorlibStepIcon
                    icon={index + 1}
                    active={active}
                    completed={completed}
                  />
                  <span
                    className={cn(
                      "mt-4 text-center font-sans text-sm font-normal text-muted-foreground",
                      (active || completed) && "font-medium text-foreground"
                    )}
                  >
                    {label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <br />
        {activeStep === 0 && (
          <LocationField
            states={userData}
            handleChange={setUserData}
            handleBack={handleBack}
            handleNext={handleNext}
          />
        )}
        {activeStep === 1 && (
          <UserTypeField
            states={userData}
            setState={setState}
            handleChange={setUserData}
            handleBack={handleBack}
            handleNext={handleNext}
          />
        )}
        {activeStep === 2 && (
          <AboutUserField
            states={userData}
            setState={setState}
            handleChange={setUserData}
            handleBack={handleBack}
            handleNext={handleNext}
          >
            {userData.userType === "employer" ? (
              <EmployerFiled
                states={userData}
                setState={setState}
                handleChange={setUserData}
              />
            ) : (
              <JobSekeerFiled
                states={userData}
                setState={setState}
                handleChange={setUserData}
              />
            )}
          </AboutUserField>
        )}
        {activeStep === 3 && (
          <UserForm
            states={userData}
            setState={setState}
            errors={errors}
            handleChange={setUserData}
            handleBack={handleBack}
            handleNext={handleNext}
            submit={submit}
          />
        )}
      </Card>
    </div>
  );
}

export default Regester;
