let prayerTimes = {};
const adan = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-bells-attention-933.mp3');
let adanPlayed = false;

function updateClock() {
    const now = new Date();
    const options = {
        year: 'numeric',
        month: 'long',
        weekday: 'long',
        day: 'numeric'
    };
    document.getElementById('date').textContent = now.toLocaleDateString('en-GB', options);

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;

    // Mise à jour des classes active/next
    updatePrayerTimeStatus(hours, minutes);
    
    // Vérifier si c'est l'heure de la prière
    if (Object.keys(prayerTimes).length > 0) {
        const currentTime = `${hours}:${minutes}`;
        const currentSeconds = now.getSeconds();
        
        if (Object.values(prayerTimes).includes(currentTime) && currentSeconds === 0 && !adanPlayed) {
            adan.play();
            adanPlayed = true;
            
            setTimeout(() => {
                adanPlayed = false;
            }, 60000);
        }
        
        if (!Object.values(prayerTimes).includes(currentTime)) {
            adanPlayed = false;
        }
    }
}

function updatePrayerTimeStatus(currentHours, currentMinutes) {
    if (Object.keys(prayerTimes).length === 0) return;
    
    const currentTimeInMinutes = parseInt(currentHours) * 60 + parseInt(currentMinutes);
    const prayerTimesArray = [
        { name: 'fajr', time: prayerTimes.fajr },
        { name: 'dhuhr', time: prayerTimes.dhuhr },
        { name: 'asr', time: prayerTimes.asr },
        { name: 'maghrib', time: prayerTimes.maghrib },
        { name: 'isha', time: prayerTimes.isha }
    ];
    
    const prayerTimesInMinutes = prayerTimesArray.map(prayer => {
        const [hours, minutes] = prayer.time.split(':').map(Number);
        return {
            name: prayer.name,
            timeInMinutes: hours * 60 + minutes
        };
    });
    
    prayerTimesInMinutes.sort((a, b) => a.timeInMinutes - b.timeInMinutes);
    
    document.querySelectorAll('.prayer-time').forEach(el => {
        el.classList.remove('active', 'next');
    });
    
    let nextPrayer = null;
    for (const prayer of prayerTimesInMinutes) {
        if (prayer.timeInMinutes > currentTimeInMinutes) {
            nextPrayer = prayer;
            break;
        }
    }
    
    if (!nextPrayer && prayerTimesInMinutes.length > 0) {
        nextPrayer = prayerTimesInMinutes[0];
    }
    
    if (nextPrayer) {
        const nextElement = document.querySelector(`#${nextPrayer.name}-time`).closest('.prayer-time');
        if (nextElement) {
            nextElement.classList.add('next');
        }
    }
}

// UNE SEULE FONCTION fetchPrayerTimes !
async function fetchPrayerTimes() {
    try {
        // Appel à VOTRE API sur Vercel
        const response = await fetch('/api/prayer-times');
        const data = await response.json();
        
        // Stocker dans la variable globale
        prayerTimes = data;
        
        // CORRECTION : Chaque ID reçoit SA propre valeur
        document.getElementById('fajr-time').textContent = prayerTimes.fajr;
        document.getElementById('dhuhr-time').textContent = prayerTimes.dhuhr;
        document.getElementById('asr-time').textContent = prayerTimes.asr;
        document.getElementById('maghrib-time').textContent = prayerTimes.maghrib;
        document.getElementById('isha-time').textContent = prayerTimes.isha;
        
        // Mettre à jour le statut
        const now = new Date();
        updatePrayerTimeStatus(
            String(now.getHours()).padStart(2, '0'),
            String(now.getMinutes()).padStart(2, '0')
        );
        
    } catch (error) {
        console.error('Error fetching prayer times:', error);
        // Fallback : utiliser l'API directement si votre API échoue
        try {
            const fallbackResponse = await fetch('https://api.aladhan.com/v1/timingsByCity/today?city=Tanger&country=Morocco&method=2');
            const fallbackData = await fallbackResponse.json();
            
            prayerTimes = {
                fajr: fallbackData.data.timings.Fajr,
                dhuhr: fallbackData.data.timings.Dhuhr,
                asr: fallbackData.data.timings.Asr,
                maghrib: fallbackData.data.timings.Maghrib,
                isha: fallbackData.data.timings.Isha
            };
            
            document.getElementById('fajr-time').textContent = prayerTimes.fajr;
            document.getElementById('dhuhr-time').textContent = prayerTimes.dhuhr;
            document.getElementById('asr-time').textContent = prayerTimes.asr;
            document.getElementById('maghrib-time').textContent = prayerTimes.maghrib;
            document.getElementById('isha-time').textContent = prayerTimes.isha;
            
        } catch (fallbackError) {
            console.error('Fallback also failed:', fallbackError);
        }
    }
}

setInterval(updateClock, 1000);
fetchPrayerTimes();