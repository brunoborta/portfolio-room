import { Comment, Hint, SectionFull } from "../styles";

// The name and the welcome play in the entrance (Intro); what stays over
// the room is the credit and the nudge toward the computer.
const Hero = () => (
  <SectionFull>
    <Comment>(inspired by boko33&apos;s amazing website)</Comment>
    <Hint>Psst… try clicking the computer.</Hint>
  </SectionFull>
);

export default Hero;
