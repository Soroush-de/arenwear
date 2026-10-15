const HUE_STEPS = 360;

const hueFromName = (name) =>
  Array.from(name).reduce((hue, character) => (hue * 31 + character.codePointAt(0)) % HUE_STEPS, 7);

export default function CustomerAvatar({ name }) {
  return (
    <span className="pn-avatar pn-avatar-customer" style={{ "--hue": hueFromName(name) }} aria-hidden="true">
      {Array.from(name.trim())[0] ?? "؟"}
    </span>
  );
}
