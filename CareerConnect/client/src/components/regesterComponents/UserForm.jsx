import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const fieldRow = "flex w-full items-center justify-between gap-0";
const body1 = "font-sans text-base font-normal leading-normal";
const h6 = "font-sans text-base font-semibold leading-normal";
const inputClass = "h-11 px-3.5 font-sans text-sm font-normal md:text-sm";
const helperClass = "mx-3.5 mt-[3px] font-sans text-xs leading-[1.66] text-destructive";
// Material UI Radio / Checkbox default color is the theme's secondary (deepOrange)
const secondaryRadio =
  "text-secondary data-[state=checked]:border-secondary [&_svg]:fill-secondary";
const secondaryCheckbox =
  "data-[state=checked]:border-secondary data-[state=checked]:bg-secondary";

const UserForm = ({
  states,
  setState,
  errors,
  handleChange,
  handleBack,
  submit,
  loading,
}) => {
  return (
    <>
      <form className="flex flex-col justify-center p-8">
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${body1}`}>first name :</span>
          <div className="w-full">
            <Input
              className={inputClass}
              placeholder="enter first name"
              value={states.firstName}
              name="firstName"
              onChange={handleChange}
              aria-invalid={errors?.firstName ? true : false}
            />
            <p className={helperClass}>
              {errors?.firstName && errors?.firstName.isLength}
            </p>
          </div>
        </Label>
        <br />
        <br />
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${body1}`}>last name :</span>
          <div className="w-full">
            <Input
              className={inputClass}
              placeholder="enter last name"
              value={states.lastName}
              name="lastName"
              onChange={handleChange}
              aria-invalid={errors?.lastName ? true : false}
            />
            <p className={helperClass}>
              {errors?.lastName && errors?.lastName.isLength}
            </p>
          </div>
        </Label>
        <br />
        <br />
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${body1}`}>email :</span>
          <div className="w-full">
            <Input
              className={inputClass}
              placeholder="enter your email"
              value={states.email}
              name="email"
              onChange={handleChange}
              aria-invalid={errors?.email ? true : false}
            />
            <p className={helperClass}>
              {errors?.email?.isEmail && errors?.email?.isEmail}
              {errors?.email === 1 && "email already exist"}
            </p>
          </div>
        </Label>
        <br />
        <br />
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${body1}`}>password :</span>
          <div className="w-full">
            <Input
              className={inputClass}
              placeholder="enter your password"
              value={states.password}
              name="password"
              type="password"
              onChange={handleChange}
              aria-invalid={errors?.password ? true : false}
            />
            <p className={helperClass}>
              {errors?.password && errors?.password.isLength}
            </p>
          </div>
        </Label>
        <br />
        <br />
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${body1}`}>description :</span>
          <Input
            className={inputClass}
            placeholder="enter your description"
            value={states.description}
            name="description"
            onChange={handleChange}
          />
        </Label>
        <br />
        <div className="w-full">
          <fieldset className="inline-flex flex-col border-0">
            <legend className={`${body1} leading-none text-muted-foreground`}>
              Gender
            </legend>
            <RadioGroup
              aria-label="gender"
              name="gender"
              value={states.gender}
              onValueChange={(value) =>
                setState((p) => ({ ...p, gender: value }))
              }
              className="gap-0"
            >
              <Label className={`${body1} cursor-pointer gap-2 py-[9px]`}>
                <RadioGroupItem className={secondaryRadio} value="female" />
                Female
              </Label>
              <Label className={`${body1} cursor-pointer gap-2 py-[9px]`}>
                <RadioGroupItem className={secondaryRadio} value="male" />
                Male
              </Label>
              <Label className={`${body1} cursor-pointer gap-2 py-[9px]`}>
                <RadioGroupItem className={secondaryRadio} value="personale" />
                personale
              </Label>
            </RadioGroup>
          </fieldset>
        </div>
        <br /> <br />
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${h6}`}>borth Date :</span>
          <div className="w-full">
            <Input
              type="date"
              name="borthDate"
              value={states.borthDate}
              className="w-auto font-sans text-base font-normal md:text-base"
              onChange={handleChange}
              aria-invalid={errors?.borthDate ? true : false}
            />
            <p className={helperClass}>
              {errors?.borthDate && "inValid Date"}
            </p>
          </div>
        </Label>
        <br /> <br />
        <h6 className={`${h6} text-secondary`}>phone :</h6>
        <Label className={fieldRow}>
          <span className={`w-[10rem] ${h6}`}>number :</span>
          <div className="w-full">
            <Input
              className={inputClass}
              placeholder="enter your phone number"
              value={states.phone.number}
              type="tel"
              name="number"
              onChange={(e) => handleChange(e, "phone")}
              aria-invalid={errors["phone.number"] === 1 ? true : false}
            />
            <p className={helperClass}>
              {errors["phone.number"] === 1 && "number already exist"}
            </p>
          </div>
        </Label>
        <Label className={`${h6} block cursor-pointer text-muted-foreground`}>
          would you phone be visible to people :{" "}
          <Checkbox
            className={`${secondaryCheckbox} align-middle`}
            checked={states.phone.visible}
            name="visible"
            onCheckedChange={(checked) =>
              handleChange(
                { target: { name: "visible", type: "checkbox", checked } },
                "phone"
              )
            }
          />
        </Label>
        {errors?.userName && (
          <h6 className={`${h6} text-secondary`}>{errors.userName}</h6>
        )}
      </form>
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
        <Button className="float-right uppercase" onClick={submit} size="lg">
          finish
        </Button>
      </div>
    </>
  );
};

export default UserForm;
