
const mockRoutes = {
  "GET /api/v1/users/me": async () => {},
  "GET /api/v1/users": async () => {},
  "GET /api/v1/users/:id": async () => {}
};

function matchRoute(method, urlString) {
  const [path, queryString] = urlString.split("?");
  const pathTokens = path.split("/").filter(Boolean);

  for (const routeKey of Object.keys(mockRoutes)) {
    const [routeMethod, routePath] = routeKey.split(" ");
    if (routeMethod !== method) continue;

    const routeTokens = routePath.split("/").filter(Boolean);
    if (routeTokens.length !== pathTokens.length) continue;

    const params = {};
    let isMatch = true;
    for (let i = 0; i < routeTokens.length; i++) {
      if (routeTokens[i].startsWith(":")) {
        params[routeTokens[i].slice(1)] = pathTokens[i];
      } else if (routeTokens[i].toLowerCase() !== pathTokens[i].toLowerCase()) {
        isMatch = false;
        break;
      }
    }
    if (isMatch) {
      return { handler: routeKey, params };
    }
  }
  return null;
}

console.log(matchRoute("GET", "/api/v1/users/me"));

