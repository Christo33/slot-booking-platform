import { configuration, createApp } from "./server";

async function main() {
  const settings = configuration(process.env);
  const app = await createApp(settings);
  try {
    await app.listen(settings.port, settings.host);
  } catch (error) {
    await app.close();
    throw error;
  }
}

main().catch(() => {
  console.error(
    JSON.stringify({
      level: "fatal",
      message:
        "API startup failed. Check environment values and port availability.",
    }),
  );
  process.exitCode = 1;
});
