import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';

// Chart.js will be loaded dynamically to avoid build errors
declare var Chart: any;

@Component({
  selector: 'app-progress',
  templateUrl: './progress.page.html',
  styleUrls: ['./progress.page.scss'],
  standalone: false
})
export class ProgressPage implements OnInit {
  @ViewChild('accuracyChart', { static: false }) accuracyChart!: ElementRef;

  selectedPeriod: string = 'week';
  customStartDate: string = '';
  customEndDate: string = '';
  
  chart: any;
  chartLoaded = false;

  overallStats = {
    accuracy: 0,
    avgTimePerCard: 0,
    totalCards: 0,
    skippedCards: 0
  };

  categoryStats = [
    {
      name: 'People',
      icon: '👨‍👩‍👧‍👦',
      accuracy: 0,
      cardsPlayed: 0,
      avgTime: 0
    },
    {
      name: 'Places',
      icon: '🏡',
      accuracy: 0,
      cardsPlayed: 0,
      avgTime: 0
    },
    {
      name: 'Objects',
      icon: '🧸',
      accuracy: 0,
      cardsPlayed: 0,
      avgTime: 0
    }
  ];

  recentSessions: any[] = [];
  insights: any[] = [];

  constructor() {}

  async ngOnInit() {
    await this.loadChartJS();
    this.loadProgressData();
    this.generateInsights();
    
    // Create chart after data is loaded
    if (this.chartLoaded) {
      setTimeout(() => {
        this.createChart();
      }, 100);
    }
  }

  async ngAfterViewInit() {
    // Chart creation is now handled in ngOnInit after data loading
  }

  async loadChartJS() {
    try {
      const chartModule = await import('chart.js');
      const { Chart, registerables } = chartModule;
      Chart.register(...registerables);
      (window as any).Chart = Chart;
      this.chartLoaded = true;
    } catch (error) {
      console.warn('Chart.js not available, charts will be disabled');
      this.chartLoaded = false;
    }
  }

  onPeriodChange() {
    this.loadProgressData();
    this.updateChart();
  }

  loadProgressData() {
    // Load game session data from localStorage
    const gameData = this.getGameSessionData();
    
    // Calculate overall stats
    this.calculateOverallStats(gameData);
    
    // Calculate category performance
    this.calculateCategoryStats(gameData);
    
    // Load recent sessions
    this.loadRecentSessions(gameData);
  }

  getGameSessionData() {
    try {
      const sessions = localStorage.getItem('gameSessions');
      if (!sessions) {
        // Create sample data if none exists
        this.createSampleData();
        return JSON.parse(localStorage.getItem('gameSessions') || '[]');
      }
      return JSON.parse(sessions);
    } catch (error) {
      console.error('Error loading game sessions:', error);
      return [];
    }
  }

  createSampleData() {
    const sampleSessions = [
      {
        timestamp: Date.now() - (7 * 24 * 60 * 60 * 1000), // 7 days ago
        category: 'people',
        totalQuestions: 10,
        correctAnswers: 8,
        totalTime: 120,
        skipped: 1
      },
      {
        timestamp: Date.now() - (5 * 24 * 60 * 60 * 1000), // 5 days ago
        category: 'places',
        totalQuestions: 8,
        correctAnswers: 6,
        totalTime: 95,
        skipped: 0
      },
      {
        timestamp: Date.now() - (3 * 24 * 60 * 60 * 1000), // 3 days ago
        category: 'objects',
        totalQuestions: 12,
        correctAnswers: 10,
        totalTime: 140,
        skipped: 2
      },
      {
        timestamp: Date.now() - (1 * 24 * 60 * 60 * 1000), // 1 day ago
        category: 'people',
        totalQuestions: 15,
        correctAnswers: 13,
        totalTime: 180,
        skipped: 1
      }
    ];
    
    localStorage.setItem('gameSessions', JSON.stringify(sampleSessions));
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

  calculateCategoryStats(sessions: any[]) {
    // Reset stats
    this.categoryStats.forEach(category => {
      category.accuracy = 0;
      category.cardsPlayed = 0;
      category.avgTime = 0;
    });

    // Calculate for each category including category-match game
    this.categoryStats.forEach(category => {
      const categoryName = category.name.toLowerCase();
      
      // Get sessions for this category from name-that-memory game
      const categorySessions = sessions.filter(s => s.category === categoryName);
      
      // Get sessions from category-match game and filter by category performance
      const categoryMatchSessions = sessions.filter(s => s.category === 'category-match');
      
      let totalQuestions = 0;
      let totalCorrect = 0;
      let totalTime = 0;

      // Process category-specific sessions
      categorySessions.forEach(session => {
        totalQuestions += session.totalQuestions;
        totalCorrect += session.correctAnswers;
        totalTime += session.totalTime;
      });

      // For category-match, we need to estimate performance per category
      // This is a simplified approach - in a real app you'd track per-category stats
      categoryMatchSessions.forEach(session => {
        const questionsPerCategory = Math.floor(session.totalQuestions / 3);
        const correctPerCategory = Math.floor(session.correctAnswers / 3);
        const timePerCategory = Math.floor(session.totalTime / 3);
        
        totalQuestions += questionsPerCategory;
        totalCorrect += correctPerCategory;
        totalTime += timePerCategory;
      });

      if (totalQuestions > 0) {
        category.accuracy = Math.round((totalCorrect / totalQuestions) * 100);
        category.cardsPlayed = totalQuestions;
        category.avgTime = Math.round(totalTime / totalQuestions);
      }
    });
  }

  loadRecentSessions(sessions: any[]) {
    this.recentSessions = sessions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5)
      .map(session => ({
        date: new Date(session.timestamp),
        category: session.category.charAt(0).toUpperCase() + session.category.slice(1),
        accuracy: Math.round((session.correctAnswers / session.totalQuestions) * 100),
        correctAnswers: session.correctAnswers,
        totalQuestions: session.totalQuestions,
        duration: Math.round(session.totalTime / 60),
        skipped: session.skipped
      }));
  }

  createChart() {
    if (!this.accuracyChart || !this.chartLoaded || !(window as any).Chart) {
      console.log('Chart creation failed - missing requirements');
      return;
    }

    const ctx = this.accuracyChart.nativeElement.getContext('2d');
    const chartData = this.getChartData();

    // Destroy existing chart if it exists
    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new (window as any).Chart(ctx, {
      type: 'line',
      data: {
        labels: chartData.labels,
        datasets: [{
          label: 'Accuracy %',
          data: chartData.data,
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#4caf50',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: function(value: any) {
                return value + '%';
              }
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.1)'
            }
          },
          x: {
            grid: {
              color: 'rgba(0, 0, 0, 0.1)'
            }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: '#ffffff',
            bodyColor: '#ffffff',
            borderColor: '#4caf50',
            borderWidth: 1
          }
        }
      }
    });
    
    console.log('Chart created successfully');
  }

  getChartData() {
    const sessions = this.getGameSessionData();
    
    if (sessions.length === 0) {
      // Return sample chart data if no sessions exist
      return {
        labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'],
        data: [75, 80, 85, 82, 88]
      };
    }
    
    const groupedData = this.groupSessionsByDate(sessions);
    
    return {
      labels: Object.keys(groupedData).slice(-7), // Last 7 days
      data: Object.values(groupedData).slice(-7).map((sessions: any) => {
        const totalQuestions = sessions.reduce((sum: number, s: any) => sum + s.totalQuestions, 0);
        const totalCorrect = sessions.reduce((sum: number, s: any) => sum + s.correctAnswers, 0);
        return Math.round((totalCorrect / totalQuestions) * 100) || 0;
      })
    };
  }

  groupSessionsByDate(sessions: any[]) {
    return sessions.reduce((groups, session) => {
      const date = new Date(session.timestamp).toLocaleDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(session);
      return groups;
    }, {});
  }

  updateChart() {
    if (this.chart) {
      const chartData = this.getChartData();
      this.chart.data.labels = chartData.labels;
      this.chart.data.datasets[0].data = chartData.data;
      this.chart.update();
    }
  }

  generateInsights() {
    const sessions = this.getGameSessionData();
    this.insights = [];

    // Accuracy insight
    if (this.overallStats.accuracy >= 80) {
      this.insights.push({
        icon: '🎉',
        title: 'Excellent Performance!',
        message: `Great job! Your accuracy of ${this.overallStats.accuracy}% shows strong memory retention.`
      });
    } else if (this.overallStats.accuracy >= 60) {
      this.insights.push({
        icon: '👍',
        title: 'Good Progress',
        message: `You're doing well with ${this.overallStats.accuracy}% accuracy. Keep practicing!`
      });
    } else {
      this.insights.push({
        icon: '💪',
        title: 'Room for Improvement',
        message: 'Consider reviewing cards more frequently to improve recognition.'
      });
    }

    // Time insight
    if (this.overallStats.avgTimePerCard > 10) {
      this.insights.push({
        icon: '⏰',
        title: 'Take Your Time',
        message: 'No rush! Taking time to think helps with memory formation.'
      });
    }

    // Category insight
    const bestCategory = this.categoryStats.reduce((best, current) => 
      current.accuracy > best.accuracy ? current : best
    );
    
    if (bestCategory.accuracy > 0) {
      this.insights.push({
        icon: '🌟',
        title: 'Strongest Category',
        message: `You excel at ${bestCategory.name} with ${bestCategory.accuracy}% accuracy!`
      });
    }
  }

  getAccuracyClass(accuracy: number): string {
    if (accuracy >= 80) return 'excellent';
    if (accuracy >= 60) return 'good';
    return 'needs-improvement';
  }

  exportData() {
    const allData = {
      overallStats: this.overallStats,
      categoryStats: this.categoryStats,
      recentSessions: this.recentSessions,
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `progress-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  }

  // Helper method to save game session data (call this from your game pages)
  static saveGameSession(sessionData: {
    category: string;
    totalQuestions: number;
    correctAnswers: number;
    skipped: number;
    totalTime: number; // in seconds
    timestamp: string;
  }) {
    const sessions = JSON.parse(localStorage.getItem('gameSessions') || '[]');
    sessions.push(sessionData);
    localStorage.setItem('gameSessions', JSON.stringify(sessions));
  }
}


