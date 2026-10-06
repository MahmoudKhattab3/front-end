import { apiRequest } from "@/shared/api/client";

export type UserSummaryResponse = {
  id: string;
  name: string;
  profileImageUrl: string | null;
  alreadyContact: boolean;
};

export type ContactResponse = {
  id: string;
  user: UserSummaryResponse;
  nickname: string;
  createdAt: string;
};

export type Page<T> = {
  content: T[];
  pageable: any;
  last: boolean;
  totalElements: number;
  totalPages: number;
  first: boolean;
  size: number;
  number: number;
  sort: any;
  numberOfElements: number;
  empty: boolean;
};

export function searchContact(identifier: string) {
  return apiRequest<UserSummaryResponse>(`/api/v1/contacts/search?identifier=${encodeURIComponent(identifier)}`);
}

export function addContact(identifier: string, nickname?: string) {
  return apiRequest<ContactResponse>("/api/v1/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, nickname }),
  });
}

export function listContacts(query = "", page = 0, size = 20) {
  const qParam = query ? `&q=${encodeURIComponent(query)}` : "";
  return apiRequest<Page<ContactResponse>>(`/api/v1/contacts?page=${page}&size=${size}${qParam}`);
}

export function deleteContact(contactId: string) {
  return apiRequest<void>(`/api/v1/contacts/${contactId}`, {
    method: "DELETE",
  });
}
