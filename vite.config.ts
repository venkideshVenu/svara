import { defineConfig } from "vite";
import { routes } from "./src/app/routes";

export default defineConfig({
  appType: "mpa",
  build: {
    rollupOptions: {
      input: Object.values(routes).map(
        (route) => "." + route.path + "index.html",
      ),
    },
  },
});
