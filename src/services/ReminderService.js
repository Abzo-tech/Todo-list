// Service de gestion des rappels sonores
class ReminderService {
  constructor() {
    this.checkInterval = null;
    this.audioContext = null;
    this.audioCache = new Map();
  }

  // Initialiser le service de rappels
  startChecking(tasks, onReminder) {
    this.stopChecking();

    this.checkInterval = setInterval(() => {
      this.checkReminders(tasks, onReminder);
    }, 30000); // Vérifier toutes les 30 secondes

    // Vérifier immédiatement au démarrage
    this.checkReminders(tasks, onReminder);
  }

  // Arrêter la vérification des rappels
  stopChecking() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  // Vérifier les rappels à déclencher
  checkReminders(tasks, onReminder) {
    const now = new Date();

    tasks.forEach(task => {
      if (!task.reminderEnabled || task.completed) return;

      const startDate = new Date(task.startDate);
      const timeDiff = startDate.getTime() - now.getTime();
      const minutesDiff = timeDiff / (1000 * 60);

      // Rappel 15 minutes avant
      if (minutesDiff <= 15 && minutesDiff > 14) {
        this.triggerReminder(task, '15 minutes', onReminder);
      }
      // Rappel 5 minutes avant
      else if (minutesDiff <= 5 && minutesDiff > 4) {
        this.triggerReminder(task, '5 minutes', onReminder);
      }
      // Rappel au moment exact
      else if (minutesDiff <= 0 && minutesDiff > -1) {
        this.triggerReminder(task, 'maintenant', onReminder);
      }
    });
  }

  // Déclencher un rappel
  triggerReminder(task, timeLeft, onReminder) {
    // Éviter les rappels multiples pour la même tâche
    const reminderKey = `${task.id}-${timeLeft}`;
    if (this.triggeredReminders?.has(reminderKey)) return;

    if (!this.triggeredReminders) {
      this.triggeredReminders = new Set();
    }
    this.triggeredReminders.add(reminderKey);

    // Jouer le son de rappel
    this.playReminderSound(task.reminderSound);

    // Appeler le callback
    if (onReminder) {
      onReminder(task, timeLeft);
    }

    // Nettoyer après 5 minutes pour permettre de nouveaux rappels
    setTimeout(() => {
      this.triggeredReminders?.delete(reminderKey);
    }, 5 * 60 * 1000);
  }

  // Jouer un son de rappel
  async playReminderSound(soundType = 'default') {
    try {
      // Créer le contexte audio si nécessaire
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }

      // Générer un son simple si pas de fichier audio personnalisé
      this.generateBeepSound();

    } catch (error) {
      console.error('Erreur lors de la lecture du son de rappel:', error);
    }
  }

  // Générer un son de bip simple
  generateBeepSound() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
    oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  // Nettoyer les ressources
  destroy() {
    this.stopChecking();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.audioCache.clear();
    this.triggeredReminders?.clear();
  }
}

// Instance globale du service
const reminderService = new ReminderService();

export default reminderService;