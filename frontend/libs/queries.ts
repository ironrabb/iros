import { gql, type TypedDocumentNode } from "@apollo/client";

export type ApartmentStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export interface Apartment {
  _id: string;
  apartmentNumber: number;
  apartmentFloor: number;
  apartmentStatus: ApartmentStatus;
}

export const GET_APARTMENTS: TypedDocumentNode<{ getApartments: { list: Apartment[] } }> = gql`
  query GetApartments {
    getApartments(input: { page: 1, limit: 100, search: {} }) {
      list {
        _id
        apartmentNumber
        apartmentFloor
        apartmentStatus
      }
    }
  }
`;
