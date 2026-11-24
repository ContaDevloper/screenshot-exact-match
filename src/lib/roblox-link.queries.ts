import { queryOptions } from "@tanstack/react-query";
import { robloxLinkQuery } from "./roblox-link.functions";

export const robloxAccountOptions = () => queryOptions({
  queryKey: ["roblox-link"], queryFn: () => robloxLinkQuery(), staleTime: 10000,
});