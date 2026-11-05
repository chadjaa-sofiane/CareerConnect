import { MapPin, User, Settings, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

const colorlibGradient =
  "bg-[linear-gradient(136deg,rgb(242,113,33)_0%,rgb(233,64,87)_50%,rgb(138,35,135)_100%)]";

function ColorlibStepIcon(props) {
  const { active, completed } = props;

  const icons = {
    1: <MapPin />,
    2: <User />,
    3: <Settings />,
    4: <UserPlus />,
  };

  return (
    <div
      className={cn(
        "z-10 flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#ccc] text-white",
        active && cn(colorlibGradient, "shadow-[0_4px_10px_0_rgba(0,0,0,.25)]"),
        completed && colorlibGradient
      )}
    >
      {icons[String(props.icon)]}
    </div>
  );
}

export default ColorlibStepIcon;
