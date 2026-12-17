import { Section, FloatingCard, TitleSection, Paragraph } from "../styles";
import { developerJourney } from "../../../../content/about";

const DeveloperJourney = ({ id }) => (
  <Section height="200dvh" id={id}>
    <FloatingCard $column={2} $row={1} $right>
      <TitleSection>{developerJourney.title}</TitleSection>
      {developerJourney.paragraphs.map((text) => (
        <Paragraph key={text}>{text}</Paragraph>
      ))}
    </FloatingCard>
  </Section>
);

export default DeveloperJourney;
