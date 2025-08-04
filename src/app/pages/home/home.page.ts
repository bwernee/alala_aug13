import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  username: string = 'Player';
  
  overallStats = {
    accuracy: 0,
    avgTimePerCard: 0,
    totalCards: 0,
    skippedCards: 0
  };

  recentSessionsCount: number = 0;

  constructor() {}

  ngOnInit() {
    this.loadProgressData();
  }

  ionViewWillEnter() {
    // Refresh data when returning to home page
    this.loadProgressData();
  }

  loadProgressData() {
    // Get game session data from localStorage (same logic as progress page)
    const gameData = this.getGameSessionData();
    this.calculateOverallStats(gameData);
    this.recentSessionsCount = gameData.length;
  }

  getGameSessionData() {
    // Get last 30 days of data for home screen
    const allSessions = JSON.parse(localStorage.getItem('gameSessions') || '[]');
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return allSessions.filter((session: any) => {
      const sessionDate = new Date(session.timestamp);
      return sessionDate >= thirtyDaysAgo && sessionDate <= now;
    });
  }

  calculateOverallStats(sessions: any[]) {
    if (sessions.length === 0) {
      this.overallStats = { accuracy: 0, avgTimePerCard: 0, totalCards: 0, skippedCards: 0 };
      return;
    }

    const totalQuestions = sessions.reduce((sum, s) => sum + s.totalQuestions, 0);
    const totalCorrect = sessions.reduce((sum, s) => sum + s.correctAnswers, 0);
    const totalTime = sessions.reduce((sum, s) => sum + s.totalTime, 0);
    const totalSkipped = sessions.reduce((sum, s) => sum + s.skipped, 0);

    this.overallStats = {
      accuracy: Math.round((totalCorrect / totalQuestions) * 100) || 0,
      avgTimePerCard: Math.round(totalTime / totalQuestions) || 0,
      totalCards: totalQuestions,
      skippedCards: totalSkipped
    };
  }

  getProgressMessage(): string {
    const accuracy = this.overallStats.accuracy;
    if (accuracy >= 90) return 'Amazing progress!';
    if (accuracy >= 80) return 'Great job!';
    if (accuracy >= 70) return 'Good progress!';
    if (accuracy >= 60) return 'Keep it up!';
    if (accuracy > 0) return 'Getting started!';
    return 'Start your journey!';
  }
}
