import { feedPosts, issues, profile, weeklyRanks } from "../data/content";
import type { ClashIssue, DebaterProfile, FeedPost, RankRow } from "../types";
import { request } from "./http";

export function fetchIssues() {
  return request<ClashIssue[]>("/issues").catch(() => issues);
}

export function fetchFeed() {
  return request<FeedPost[]>("/feed").catch(() => feedPosts);
}

export function fetchWeeklyRanks() {
  return request<RankRow[]>("/ranks/weekly").catch(() => weeklyRanks);
}

export function fetchProfile() {
  return request<DebaterProfile>("/me").catch(() => profile);
}
