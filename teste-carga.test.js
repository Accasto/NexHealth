import http from "k6/http";
import { sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 50 },
    { duration: "1m", target: 200 },
    { duration: "1m", target: 500 },
    { duration: "30s", target: 0 },
  ],
};

export default function () {
  const payload = JSON.stringify({
    name: `Usuario ${__VU}-${__ITER}`,
    email: `teste${__VU}${__ITER}@exemplo.com`,
    password: "123456",
  });

  const params = {
    headers: { "Content-Type": "application/json" },
  };

  http.post("http://localhost:3333/api/auth/register", payload, params);
  sleep(1);
}
