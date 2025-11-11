import axios from "axios";
import Constants from "expo-constants";

const expoConfig = Constants.expoConfig || Constants.manifest || {};
const extras = expoConfig.extra || {};
const API_BASE = extras.API_BASE || process.env.API_BASE || "https://api.intra.42.fr/v2";
const UID = extras.UID || process.env.UID;
const SECRET = extras.SECRET || process.env.SECRET;

console.log("auth — expoConfig:", Boolean(Constants.expoConfig));
console.log("auth — manifest:", Boolean(Constants.manifest));
console.log("auth — extras:", extras);
console.log("auth — API_BASE:", API_BASE);
console.log("auth — UID set?:", !!UID);
console.log("auth — SECRET set?:", !!SECRET);

let tokenData = null;

export const getAccessToken = async () => {
  if (tokenData && Date.now() < tokenData.expires_at) {
    return tokenData.access_token;
  }
  const res = await axios.post(`${API_BASE}/oauth/token`, {
    grant_type: "client_credentials",
    client_id: UID,
    client_secret: SECRET,
  });
  tokenData = {
    access_token: res.data.access_token,
    expires_at: Date.now() + res.data.expires_in * 1000,
  };
  return tokenData.access_token;
};
