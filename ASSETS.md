# Arena asset manifest

| Item | Origin | Usage |
| --- | --- | --- |
| Court, tunnel, net, flooring, benches, stands, signs, lights, player room furniture and kit | Original procedural meshes and canvas maps in ArenaScene and Room | Project source |
| Ball, players, bone motion | Original procedural placeholders in Match | Project source |
| Interface and impact tones | Existing court-sound.ts | Project source |
| Barlow, Barlow Condensed | Fontsource npm packages | SIL Open Font License |
| UI icons | lucide-react | ISC and included upstream licenses |

No stock human models or captured motion are bundled. The rigs are articulated primitives. Contacts are approximate and shadows are simplified. Replace them with licensed Blender assets in metres with Y up, feet at the origin and forward along local +Z. Export skinned GLBs with named idle, serve, receive, set, spike, block, celebration and transition clips. Document attribution here. Compress meshes with Meshopt or Draco and use KTX2 for large texture sets. Load with Drei useGLTF and configured decoders, cache originals, clone skeletons per player and synchronize mixer times to Match contact cues. Provide low-poly mobile variants and check net clearance and reach before shipping. The current procedural assets require no GLB decoders.The owner-supplied public/profile.jpg appears in the Player Room and profile panel via profile.photo.
