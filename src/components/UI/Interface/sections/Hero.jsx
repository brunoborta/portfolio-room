import {
  Title,
  Subtitle,
  Comment,
  Hint,
  PortfolioWrapper,
  TitleWrapper,
  SectionFull,
  BigAsTitle,
} from "../styles";

const Hero = () => (
  <SectionFull>
    <PortfolioWrapper>
      <Title>Bruno Borta</Title>
      <Subtitle>Portfolio</Subtitle>
    </PortfolioWrapper>
    <TitleWrapper>
      <BigAsTitle>Hell Yeah!</BigAsTitle>
      <Subtitle>Welcome to my (actual) room!</Subtitle>
      <Comment>(inspired by boko33&apos;s amazing website)</Comment>
    </TitleWrapper>
    <Hint>Psst… try clicking the computer.</Hint>
  </SectionFull>
);

export default Hero;
