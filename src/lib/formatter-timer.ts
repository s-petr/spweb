export class FormatterTimer {
  private readonly inputLength: number
  private startTime?: number
  private elapsedSeconds?: number

  constructor(input: string) {
    this.inputLength = input.length
  }

  start() {
    this.elapsedSeconds = undefined
    this.startTime = performance.now()
  }

  end() {
    if (this.startTime === undefined) return

    this.elapsedSeconds = (performance.now() - this.startTime) / 1000
    this.startTime = undefined
  }

  print() {
    const { elapsedSeconds } = this
    if (elapsedSeconds === undefined) return

    const charactersPerSecond = Math.round(this.inputLength / elapsedSeconds)
    console.log(
      `Formatted ${this.inputLength} characters in ${elapsedSeconds.toFixed(2)} seconds (${charactersPerSecond} characters per second)`
    )
  }
}
