import { Document } from "mongoose";
import { Gender, States } from "../enums";

interface userI extends Document {
  firstName: string;
  lastName: string;
  gender: Gender;
  createdAt: Date;
  phone: {
    number: number;
    visible: boolean;
  };
  email: string;
  adresse?: string;
  ipAdresses: [{ ip: string }];
  state: States;
  borthDate: Date;
  shocialMedia: [
    {
      shocialMediaName: string;
      link: string;
    }
  ];
  dealtWith: [
    {
      userId: String;
      dealAt: Date;
    }
  ];
  description?: string;
}

export default userI;
