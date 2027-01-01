import Button from './Button'

export default function Header({ chantText, onChant }) {
  return (
    // On small screens the header dissolves so its two parts can be ordered
    // around the image; on desktop it is the left column.
    <header className="contents lg:block">
      <div className="text-center lg:text-left">
        <h1 className="text-[28px] leading-[1.2] font-semibold text-balance text-gold lg:text-[clamp(28px,2.7vw,42px)]">
          Digital Kali Ma
        </h1>
        <p className="text-[21px] lg:mt-1.5 lg:mb-[18px]">ডিজিটাল কালী মা</p>
      </div>

      <div className="order-3 w-full max-w-[600px] lg:order-none lg:max-w-none">
        <p className="text-mute lg:max-w-[34ch]">
          A man who lost his work to the machines had no money to build a temple. So he made Ma
          from his own sorrow. She did not break the machine. She taught it to bow to humanity.
        </p>
        <Button onClick={onChant} className="mt-[26px] w-full px-[18px] py-3.5 text-left lg:max-w-[330px]">
          <b className="block text-[21px] font-semibold text-gold">ওঁ ক্রীং কালিকায়ৈ নমঃ</b>
          <span className="text-[15px] text-mute tabular-nums">{chantText}</span>
        </Button>
      </div>
    </header>
  )
}
