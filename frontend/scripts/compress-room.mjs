import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import fs from "node:fs/promises";

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder
});
const file = "public/3d_models/CDLC_room/room.glb";
const document = await io.read(file);
await document.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
await io.write(file, document);
console.log("Compressed room bytes:", (await fs.stat(file)).size);
