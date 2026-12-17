import { Section, FloatingCard, TitleSection, Paragraph } from "../styles";
import { twoWorlds } from "../../../../content/about";

const TwoWorlds = ({ id }) => (
  <Section height="150dvh" id={id}>
    <FloatingCard $column={2} $row={1} $right>
      <TitleSection>{twoWorlds.title}</TitleSection>
      {twoWorlds.paragraphs.map((text) => (
        <Paragraph key={text}>{text}</Paragraph>
      ))}
    </FloatingCard>
  </Section>
);

export default TwoWorlds;
