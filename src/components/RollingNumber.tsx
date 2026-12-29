const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function RollingDigit({ digit }: { digit: string }) {
  const offset = Number(digit) * -10;

  return (
    <span className="relative inline-block">
      {/* Gives the column its width and baseline. */}
      <span className="invisible">0</span>
      <span className="absolute inset-0 overflow-y-clip">
        <span
          className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.2,0.9,0.25,1)]"
          style={{ transform: `translateY(${offset}%)` }}
        >
          {DIGITS.map((value) => (
            <span key={value}>{value}</span>
          ))}
        </span>
      </span>
    </span>
  );
}

/** Text whose digits roll to their new value when it changes. */
export function RollingNumber({ value }: { value: string }) {
  const characters = value.split('');

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="whitespace-nowrap">
        {characters.map((character, index) => {
          // Counted from the right, so the units stay the units when the number gets longer.
          const place = characters.length - index;
          const isDigit = DIGITS.includes(character);
          return isDigit ? (
            <RollingDigit key={place} digit={character} />
          ) : (
            <span key={place}>{character}</span>
          );
        })}
      </span>
    </>
  );
}
