import styled from "styled-components";
import { EGGS, PLAYLIST, eggById } from "../../eggs/eggs";
import { useEggs } from "../../eggs/eggStore";
import { MOVIES, RIDDLES } from "../movies";
import { Well, palette, pixelFont } from "../retro";

const ARTISTS = PLAYLIST.map((egg) => egg.artist).sort();

// A two-column quiz: each row's question in A, a dropdown in B. No row
// says whether its pick is right; a `status` bar under the sheet may say
// how many are. A row with a `fixed` answer shows it, and it can't change.
const Quiz = ({ head, rows, options, answers, onAnswer, labelOf, status }) => (
  <Book>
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
          {rows.map(({ id, text, fixed }, index) => (
            <tr key={id}>
              <Row>{index + 2}</Row>
              <td>{text}</td>
              <td>
                {fixed ? (
                  <select aria-label={labelOf(text)} value={fixed} disabled>
                    <option value={fixed}>{fixed}</option>
                  </select>
                ) : (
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
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Sheet>
    {status && <Status>{status}</Status>}
  </Book>
);

// playlist.xls: the song of every easter egg found so far, in the order
// found (like achievements.exe), each with a dropdown of every artist. Matching them all is the last easter egg, and
// its song then comes last, already answered.
const Playlist = () => {
  const found = useEggs((s) => s.found);
  const answers = useEggs((s) => s.answers);
  const answer = useEggs((s) => s.answer);
  const finale = eggById.playlist;
  const rows = found
    .filter((id) => id !== finale.id)
    .map((id) => ({ id, text: eggById[id].song }));
  if (found.includes(finale.id)) {
    rows.push({ id: finale.id, text: finale.song, fixed: finale.artist });
  }
  // Out of every achievement: the songs not found yet count as not right,
  // and the last achievement, its own, counts once they all are.
  const right =
    PLAYLIST.filter(
      (egg) => found.includes(egg.id) && answers[egg.id] === egg.artist
    ).length + (found.includes(finale.id) ? 1 : 0);
  return (
    <Quiz
      head={["Song", "Artist"]}
      rows={rows}
      options={ARTISTS}
      answers={answers}
      onAnswer={answer}
      labelOf={(song) => `Artist of ${song}`}
      status={`Right: ${right}/${EGGS.length}`}
    />
  );
};

// watchlist.xls: every clue in the movies folder, each with a dropdown of
// every movie.
const Movies = () => {
  const answers = useEggs((s) => s.movieAnswers);
  const answer = useEggs((s) => s.answerMovie);
  const rows = RIDDLES.map(({ clue }) => ({ id: clue, text: clue }));
  const right = RIDDLES.filter((r) => answers[r.clue] === r.movie).length;
  return (
    <Quiz
      head={["Clue", "Movie"]}
      rows={rows}
      options={MOVIES}
      answers={answers}
      onAnswer={answer}
      labelOf={(clue) => `Movie of ${clue}`}
      status={`Right: ${right}/${RIDDLES.length}`}
    />
  );
};

const Spreadsheet = ({ entry }) =>
  entry?.sheet === "movies" ? <Movies /> : <Playlist />;

const Book = styled(Well)`
  display: flex;
  flex-direction: column;
`;

const Sheet = styled.div`
  box-sizing: border-box;
  flex: 1;
  min-height: 0;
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

// Like a spreadsheet's status bar, under the cells.
const Status = styled.p`
  flex: none;
  margin: 0;
  padding: 4px 8px;
  border-top: 2px solid ${palette.shadow};
  background: ${palette.face};
  font: 600 17px ${pixelFont};
  color: ${palette.ink};
  text-align: right;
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
