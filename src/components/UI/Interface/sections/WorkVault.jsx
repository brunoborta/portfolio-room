import { Section, FloatingCard, TitleSection, Paragraph } from "../styles";

const WorkVault = ({ workVaultRef, id }) => (
  <Section ref={workVaultRef} id={id}>
    <FloatingCard $row={1} $left>
      <TitleSection>My Work Vault</TitleSection>
      <Paragraph>Welcome to my digital lair!</Paragraph>
      <Paragraph>This is where all the magic happens—literally.</Paragraph>
      <Paragraph>
        What you&apos;re seeing here is a 3D model of my actual room, the
        epicenter of my creativity.
      </Paragraph>
      <Paragraph>
        Pull up a chair (virtually), relax, and take a look around. Spoiler
        alert: this is where I turn tea into code (because for some reason,
        coffee is not my thing). Get ready for a behind-the-scenes tour of my
        work and what I do best.
      </Paragraph>
    </FloatingCard>
  </Section>
);

export default WorkVault;
