import { useMutation, useQuery } from "@apollo/client/react";
import { useMember } from "./auth";
import { GET_FAVORITES, LIKE_APARTMENT } from "./queries";

/** Ids of the saved apartments, the newest first. Empty for a visitor who is not signed in. */
export function useFavorites() {
  const member = useMember();
  const { data, error } = useQuery(GET_FAVORITES, { skip: !member });
  const [like, { loading }] = useMutation(LIKE_APARTMENT);

  const toggle = (apartmentId: string) =>
    like({
      variables: { apartmentId },
      update: (cache, result) => {
        const isSaved = result.data?.likeTargetApartment;
        cache.updateQuery({ query: GET_FAVORITES }, (current) => {
          if (!current) return current;
          const others = current.getFavorites.list.filter(({ _id }) => _id !== apartmentId);
          const saved = { __typename: "Apartment" as const, _id: apartmentId };
          return { getFavorites: { ...current.getFavorites, list: isSaved ? [saved, ...others] : others } };
        });
      },
      // The heart keeps its old state after an error
    }).catch(() => {});

  return {
    favorites: member ? data?.getFavorites.list.map(({ _id }) => _id) : [],
    error,
    toggle,
    isSaving: loading,
  };
}
