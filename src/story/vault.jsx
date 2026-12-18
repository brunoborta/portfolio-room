// Chapter 1, told in the card over the room. The other chapters are told by
// places in the room: the developer journey (2) and Two Worlds (3) on the
// right monitor (src/os/AboutDocument.jsx), contact (4) in BortaOS.
//
// Each paragraph is JSX, so it can hold <strong>bold</strong>, <em>, links…
// An apostrophe is written &apos; (JSX's lint asks for it).
import ContactPlace from "./ContactPlace";

export const VAULT = {
  title: "My Work Vault",
  paragraphs: [
    <>This is where all the magic happens. Literally.</>,
    <>
      What you&apos;re seeing here is a 3D model of my actual room, the
      epicenter of my creativity. It&apos;s where I turn tea into code (because
      for some reason, coffee is not my thing).
    </>,
    <>
      Go ahead. Click around. If you want to{" "}
      <strong>
        contact me, check the <ContactPlace />!
      </strong>
    </>,
  ],
};
