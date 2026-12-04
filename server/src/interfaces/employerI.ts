import { EmployerType } from "../enums";
import UserI from "./userI";


interface employerI extends UserI {
  employerType: EmployerType;
  propertyType: string;
  workPlace: {
    adress: string;
    name: string;
    type: string;
  };
}

export default employerI;
