import { networkInterfaces } from "node:os";
import { BlockList } from "node:net";
import { preview } from "vite";

const host = process.argv[2];
const local = Object.values(networkInterfaces())
  .flat()
  .find((i) => i?.family === "IPv4" && !i.internal && i.address === host);
if (!local || !/^192\.168\./.test(host)) {
  throw Error("Supply the computer’s 192.168.x.x home network address.");
}
const clients = new BlockList();
for (const link of Object.values(networkInterfaces()).flat()) {
  if (
    link?.family !== "IPv4" ||
    !link.cidr ||
    !link.address.startsWith("192.168.")
  )
    continue;
  const bits = Number(link.cidr.split("/")[1]);
  const subnet = new BlockList();
  subnet.addSubnet(link.address, bits);
  if (subnet.check(host)) clients.addSubnet(link.address, bits);
}
const server = await preview({
  configFile: false,
  preview: { host, port: 4173, strictPort: true, cors: false },
  plugins: [
    {
      name: "home-network-only",
      configurePreviewServer({ middlewares }) {
        middlewares.use((req, res, next) => {
          if (
            !clients.check(req.socket.remoteAddress) ||
            req.headers.host !== host + ":4173"
          ) {
            res.writeHead(403).end();
            return;
          }
          next();
        });
      },
    },
  ],
});
server.printUrls();
