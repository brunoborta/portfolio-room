import styled from "styled-components";
import { PLAYLIST } from "../../eggs/eggs";
import { useEggs } from "../../eggs/eggStore";
import { MOVIES, RIDDLES } from "../movies";
import { Well, palette, pixelFont } from "../retro";

const ARTISTS = PLAYLIST.map((egg) => egg.artist).sort();

// A two-column quiz: each row's question in A, a dropdown in B. Nothing
// says whether a pick is right.
const Quiz = ({ head, rows, options, answers, onAnswer, labelOf }) => (
  <Well>
    <Sheet>
      <table>
        <thead>
          <tr>
            <th aria-hidden="true" />
            <th>A</th>
            <th>B</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <Row>1</Row>
            <Head>{head[0]}</Head>
            <Head>{head[1]}</Head>
          </tr>
          {rows.map(({ id, text }, index) => (
            <tr key={id}>
              <Row>{index + 2}</Row>
              <td>{text}</td>
              <td>
                <select
                  aria-label={labelOf(text)}
                  value={answers[id] ?? ""}
                  onChange={(event) => onAnswer(id, event.target.value)}
                >
                  <option value="" />
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Sheet>
  </Well>
);

// playlist.xls: the song of every easter egg found so far, each with a
// dropdown of every artist. Matching them all is the last easter egg.
const Playlist = () => {
  const found = useEggs((s) => s.found);
  const answers = useEggs((s) => s.answers);
  const answer = useEggs((s) => s.answer);
  const rows = PLAYLIST.filter((egg) => found.includes(egg.id)).map((egg) => ({
    id: egg.id,
    text: egg.song,
  }));
  return (
    <Quiz
      head={["Song", "Artist"]}
      rows={rows}
      options={ARTISTS}
      answers={answers}
      onAnswer={answer}
      labelOf={(song) => `Artist of ${song}`}
    />
  );
};

// movies.xls: every clue in the movies folder, each with a dropdown of
// every movie.
const Movies = () => {
  const answers = useEggs((s) => s.movieAnswers);
  const answer = useEggs((s) => s.answerMovie);
  const rows = RIDDLES.map(({ clue }) => ({ id: clue, text: clue }));
  return (
    <Quiz
      head={["Clue", "Movie"]}
      rows={rows}
      options={MOVIES}
      answers={answers}
      onAnswer={answer}
      labelOf={(clue) => `Movie of ${clue}`}
    />
  );
};

const Spreadsheet = ({ entry }) =>
  entry?.sheet === "movies" ? <Movies /> : <Playlist />;

const Sheet = styled.div`
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
  font: 400 17px ${pixelFont};
  color: ${palette.ink};

  table {
    border-collapse: collapse;
    width: 100%;
    table-layout: fixed;
  }

  th,
  td {
    height: 30px;
    padding: 0 8px;
    border: 1px solid ${palette.face};
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  thead th {
    background: ${palette.face};
    font-weight: 600;
    text-align: center;
  }

  thead th:first-child {
    width: 36px;
  }

  select {
    width: 100%;
    border: none;
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
`;

const Row = styled.th`
  background: ${palette.face};
  text-align: center !important;
  font-weight: 600;
`;

const Head = styled.td`
  font-weight: 600;
`;

export default Spreadsheet;
