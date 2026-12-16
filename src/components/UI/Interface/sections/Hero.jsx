import {
  Title,
  Subtitle,
  Comment,
  Mouse,
  PortfolioWrapper,
  TitleWrapper,
  SectionFull,
  BigAsTitle,
} from "../styles";

const Hero = ({ mouseRef, id }) => (
  <SectionFull id={id}>
    <PortfolioWrapper>
      <Title>Bruno Borta</Title>
      <Subtitle>Portfolio</Subtitle>
    </PortfolioWrapper>
    <TitleWrapper>
      <BigAsTitle>Hell Yeah!</BigAsTitle>
      <Subtitle>Welcome to my (actual) room!</Subtitle>
      <Comment>(inspired by boko33&apos;s amazing website)</Comment>
    </TitleWrapper>
    <Mouse ref={mouseRef} />
  </SectionFull>
);

export default Hero;
