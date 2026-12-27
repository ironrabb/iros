import { gql, type TypedDocumentNode } from "@apollo/client";
import type { Text } from "./language";
import type { SignedMember } from "./auth";

export type ApartmentStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export type RoomType = "LIVING_ROOM" | "BEDROOM" | "KITCHEN" | "BATHROOM" | "HALL";

/** Rectangle in metres, x and z are the corner nearest the layout origin. The side with z = 0 has the windows. */
export interface LayoutRoom {
  roomType: RoomType;
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface FloorApartment {
  _id: string;
  apartmentNumber: number;
  apartmentStatus: ApartmentStatus;
  layoutData: {
    /** Place on the floor in metres from the middle of the building. Turned layouts have x and z reversed. */
    layoutX: number;
    layoutZ: number;
    layoutTurned: boolean;
    layoutRooms: LayoutRoom[];
  };
}

export interface Apartment {
  _id: string;
  apartmentNumber: number;
  apartmentFloor: number;
  apartmentPrice: number;
  apartmentStatus: ApartmentStatus;
  layoutData: { layoutSquare: number; layoutBedrooms: number };
}

export const GET_APARTMENTS: TypedDocumentNode<{ getApartments: { list: Apartment[] } }> = gql`
  query GetApartments {
    getApartments(input: { page: 1, limit: 100, search: {} }) {
      list {
        _id
        apartmentNumber
        apartmentFloor
        apartmentPrice
        apartmentStatus
        layoutData {
          _id
          layoutSquare
          layoutBedrooms
        }
      }
    }
  }
`;

export const GET_FLOOR_ROOMS: TypedDocumentNode<{ getApartments: { list: FloorApartment[] } }, { floor: number }> = gql`
  query GetFloorRooms($floor: Int!) {
    getApartments(input: { page: 1, limit: 100, search: { floorList: [$floor] } }) {
      list {
        _id
        apartmentNumber
        apartmentStatus
        layoutData {
          _id
          layoutX
          layoutZ
          layoutTurned
          layoutRooms {
            roomType
            x
            z
            width
            depth
          }
        }
      }
    }
  }
`;

type ApartmentUpdate = Pick<Apartment, "_id" | "apartmentStatus">;

/** The answer has the id, so the lists and the building show the new status by themselves */
export const UPDATE_APARTMENT: TypedDocumentNode<
  { updateApartmentByAdmin: ApartmentUpdate & { __typename: "Apartment" } },
  { input: ApartmentUpdate }
> = gql`
  mutation UpdateApartment($input: ApartmentUpdate!) {
    updateApartmentByAdmin(input: $input) {
      _id
      apartmentStatus
    }
  }
`;

/** Person who bought an apartment, _id is the id of the apartment. Only for the administrator. */
export interface Buyer {
  _id: string;
  buyerName: string;
  buyerPhone: string | null;
}

export const GET_BUYERS: TypedDocumentNode<{ getBuyersByAdmin: Buyer[] }> = gql`
  query GetBuyers {
    getBuyersByAdmin {
      _id
      buyerName
      buyerPhone
    }
  }
`;

export const UPDATE_BUYER: TypedDocumentNode<{ updateBuyerByAdmin: Buyer }, { input: Buyer }> = gql`
  mutation UpdateBuyer($input: BuyerUpdate!) {
    updateBuyerByAdmin(input: $input) {
      _id
      buyerName
      buyerPhone
    }
  }
`;

export interface InquiryInput {
  apartmentId: string;
  inquiryName: string;
  inquiryPhone: string;
  inquiryMessage: string | null;
}

export const CREATE_INQUIRY: TypedDocumentNode<{ createInquiry: { _id: string } }, { input: InquiryInput }> = gql`
  mutation CreateInquiry($input: InquiryInput!) {
    createInquiry(input: $input) {
      _id
    }
  }
`;

export type InquiryStatus = "NEW" | "PROCESSED";

export const INQUIRY_LABELS: Record<InquiryStatus, Text> = { NEW: "New", PROCESSED: "Contacted" };

export interface Inquiry {
  _id: string;
  inquiryName: string;
  inquiryPhone: string;
  inquiryMessage: string | null;
  inquiryStatus: InquiryStatus;
  apartmentNumber: number | null;
  createdAt: string;
}

/** Only the total of the new inquiries is needed for the menu */
export const COUNT_NEW = { input: { page: 1, limit: 1, text: "", status: "NEW" as const } };

export const GET_INQUIRIES: TypedDocumentNode<
  { getAllInquiriesByAdmin: { list: Inquiry[]; metaCounter: { total: number }[] } },
  { input: { page: number; limit: number; text: string; status: InquiryStatus | null } }
> = gql`
  query GetInquiries($input: InquiriesInquiry!) {
    getAllInquiriesByAdmin(input: $input) {
      list {
        _id
        inquiryName
        inquiryPhone
        inquiryMessage
        inquiryStatus
        apartmentNumber
        createdAt
      }
      metaCounter {
        total
      }
    }
  }
`;

// shortcut: only the latest 100 inquiries, add pages when a member can have more
export const GET_MY_INQUIRIES: TypedDocumentNode<{
  getMyInquiries: { list: (Omit<Inquiry, "inquiryName" | "inquiryPhone"> & { apartmentId: string })[] };
}> = gql`
  query GetMyInquiries {
    getMyInquiries(input: { page: 1, limit: 100 }) {
      list {
        _id
        inquiryMessage
        inquiryStatus
        apartmentId
        apartmentNumber
        createdAt
      }
    }
  }
`;

/** Members from before the phone was asked at sign up have none */
export interface Profile {
  _id: string;
  memberNick: string;
  memberPhone: string | null;
}

/** For the contact form: the phone of the member and the name from the latest inquiry */
export const GET_CONTACTS: TypedDocumentNode<{
  getMyProfile: Pick<Profile, "_id" | "memberPhone">;
  getMyInquiries: { list: Pick<Inquiry, "_id" | "inquiryName" | "inquiryPhone">[] };
}> = gql`
  query GetContacts {
    getMyProfile {
      _id
      memberPhone
    }
    getMyInquiries(input: { page: 1, limit: 1 }) {
      list {
        _id
        inquiryName
        inquiryPhone
      }
    }
  }
`;

/** The answer has the id, so Apollo updates the inquiry in the list by itself */
export const UPDATE_INQUIRY: TypedDocumentNode<
  { updateInquiryByAdmin: Pick<Inquiry, "_id" | "inquiryStatus"> },
  { input: Pick<Inquiry, "_id" | "inquiryStatus"> }
> = gql`
  mutation UpdateInquiry($input: InquiryUpdate!) {
    updateInquiryByAdmin(input: $input) {
      _id
      inquiryStatus
    }
  }
`;

interface MemberInput {
  memberNick: string;
  memberPassword: string;
}

export const LOGIN: TypedDocumentNode<{ login: SignedMember }, { input: MemberInput }> = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      _id
      memberNick
      memberType
      accessToken
    }
  }
`;

export const SIGNUP: TypedDocumentNode<{ signup: SignedMember }, { input: MemberInput & { memberPhone: string } }> =
  gql`
    mutation Signup($input: MemberInput!) {
      signup(input: $input) {
        _id
        memberNick
        memberType
        accessToken
      }
    }
  `;

export const GET_PROFILE: TypedDocumentNode<{ getMyProfile: Profile }> = gql`
  query GetProfile {
    getMyProfile {
      _id
      memberNick
      memberPhone
    }
  }
`;

export const UPDATE_PROFILE: TypedDocumentNode<
  { updateMyProfile: Profile },
  { input: { memberNick: string; memberPhone: string } }
> = gql`
  mutation UpdateProfile($input: ProfileUpdate!) {
    updateMyProfile(input: $input) {
      _id
      memberNick
      memberPhone
    }
  }
`;

export const UPDATE_PASSWORD: TypedDocumentNode<
  { updateMyPassword: Pick<SignedMember, "_id" | "accessToken"> },
  { input: { currentPassword: string; newPassword: string } }
> = gql`
  mutation UpdatePassword($input: PasswordUpdate!) {
    updateMyPassword(input: $input) {
      _id
      accessToken
    }
  }
`;

export type MemberStatus = "ACTIVE" | "BLOCK";

export interface Member extends Profile {
  memberType: SignedMember["memberType"];
  memberStatus: MemberStatus;
  createdAt: string;
}

export interface MembersInquiry {
  page: number;
  limit: number;
  sort: "createdAt" | "memberNick";
  direction: "ASC" | "DESC";
  text: string;
}

export const GET_MEMBERS: TypedDocumentNode<
  { getAllMembersByAdmin: { list: Member[]; metaCounter: { total: number }[] } },
  { input: MembersInquiry }
> = gql`
  query GetMembers($input: MembersInquiry!) {
    getAllMembersByAdmin(input: $input) {
      list {
        _id
        memberNick
        memberPhone
        memberType
        memberStatus
        createdAt
      }
      metaCounter {
        total
      }
    }
  }
`;

/** The answer has the id, so Apollo updates the member in the list by itself */
export const UPDATE_MEMBER: TypedDocumentNode<
  { updateMemberByAdmin: Omit<Member, "createdAt"> },
  { input: Partial<Omit<Member, "createdAt">> & { _id: string } }
> = gql`
  mutation UpdateMember($input: MemberUpdate!) {
    updateMemberByAdmin(input: $input) {
      _id
      memberNick
      memberPhone
      memberType
      memberStatus
    }
  }
`;

export const DELETE_MEMBER: TypedDocumentNode<{ deleteMemberByAdmin: { _id: string } }, { memberId: string }> = gql`
  mutation DeleteMember($memberId: String!) {
    deleteMemberByAdmin(memberId: $memberId) {
      _id
    }
  }
`;

export const GET_FAVORITES: TypedDocumentNode<{
  getFavorites: { list: { __typename: "Apartment"; _id: string }[] };
}> = gql`
  query GetFavorites {
    getFavorites(input: { page: 1, limit: 100 }) {
      list {
        _id
      }
    }
  }
`;

export const LIKE_APARTMENT: TypedDocumentNode<{ likeTargetApartment: boolean }, { apartmentId: string }> = gql`
  mutation LikeApartment($apartmentId: String!) {
    likeTargetApartment(apartmentId: $apartmentId)
  }
`;
