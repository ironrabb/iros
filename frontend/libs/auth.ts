import { useSyncExternalStore } from "react";

export interface SignedMember {
  memberNick: string;
  /** Missing for members from before the phone was asked at sign up */
  memberPhone?: string | null;
  memberType: "USER" | "ADMIN";
  accessToken: string;
}

const KEY = "iros-member";
const listeners = new Set<() => void>();

let savedText: string | null = null;
let member: SignedMember | null = null;

/** The member signed in on this browser. The same object is returned until it changes. */
export function getMember(): SignedMember | null {
  const text = localStorage.getItem(KEY);
  if (text !== savedText) {
    savedText = text;
    try {
      member = text ? JSON.parse(text) : null;
    } catch {
      member = null;
    }
  }
  return member;
}

export function setMember(next: SignedMember | null) {
  if (next) localStorage.setItem(KEY, JSON.stringify(next));
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

/** Also reports a sign in or a sign out in another tab */
export function subscribeMember(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useMember = () => useSyncExternalStore(subscribeMember, getMember, () => null);
