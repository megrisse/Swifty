import axios from "axios";
import Constants from "expo-constants";
import { getAccessToken } from "./auth";

const expoConfig = Constants.expoConfig || Constants.manifest || {};
const extras = expoConfig.extra || {};
console.log("api — expoConfig:", Boolean(Constants.expoConfig));
console.log("api — manifest:", Boolean(Constants.manifest));
console.log("api — extras:", extras);

const rawApiBase =
  extras.API_BASE || process.env.API_BASE || "https://api.intra.42.fr/v2";
const API_BASE = rawApiBase.replace(/\/+$/, ""); // trim trailing slash

const buildUserUrl = (login) => {
  // ensure we end up with .../v2/users/:login exactly once
  if (API_BASE.endsWith("/v2")) {
    return `${API_BASE}/users/${login}`;
  }
  return `${API_BASE}/v2/users/${login}`;
};

export const getUserData = async (login) => {
  console.log(`api — fetching user data for login: ${buildUserUrl(login)}`);
  const token = await getAccessToken();
  const res = await axios.get(buildUserUrl(login), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};
