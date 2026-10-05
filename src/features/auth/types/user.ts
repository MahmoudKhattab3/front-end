export type User = {
  id: string;
  name: string;
  phone: string;
  email: string;
  profilePhoto?: string;
};

export type RegistrationData = Omit<User, "id"> & {
  password: string;
};

export type LoginData = {
  identifier: string;
  password: string;
};
