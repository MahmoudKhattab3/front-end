export type User = {
  id: string;
  name: string;
  phone: string;
  email: string;
  profilePhoto?: string;
};

export type RegistrationData = {
  name: string;
  phone: string;
  email: string;
  password: string;
  photo?: File;
};

export type LoginData = {
  identifier: string;
  password: string;
};
