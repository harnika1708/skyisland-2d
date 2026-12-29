class ScoringSystem {
  constructor(storageKey = "skyIslandHighScore") {
    this.storageKey = storageKey;
    this.score = 0;
    this.highScore = Number(localStorage.getItem(this.storageKey)) || 0;
    this.lastBonus = 0;
  }

  reset() {
    this.score = 0;
    this.lastBonus = 0;
  }

  addIslandVisit() {
    this.score += 100;
    this.saveHighScore();
  }

  addOrbCollect() {
    this.score += 50;
    this.saveHighScore();
  }

  addLevelComplete(energyRatio, elapsedSeconds) {
    const baseBonus = 250;
    const windEfficiencyBonus = Math.round(Math.max(0, Math.min(1, energyRatio)) * 150);
    const speedBonus = Math.max(0, Math.round(100 - elapsedSeconds * 2));
    this.lastBonus = baseBonus + windEfficiencyBonus + speedBonus;
    this.score += this.lastBonus;
    this.saveHighScore();
    return {
      baseBonus,
      windEfficiencyBonus,
      speedBonus,
      totalBonus: this.lastBonus
    };
  }

  saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(this.storageKey, String(this.highScore));
    }
  }
}

window.ScoringSystem = ScoringSystem;
