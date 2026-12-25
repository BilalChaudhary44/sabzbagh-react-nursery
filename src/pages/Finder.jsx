import { useMemo, useState } from 'react'
import { Compass, RotateCcw } from 'lucide-react'
import PlantCard from '../components/PlantCard.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useSaved } from '../context/SavedContext.jsx'

// Plant Finder: a short quiz. Each answer scores every plant, and the
// three highest-scoring plants are recommended.
const questions = [
  {
    key: 'light',
    title: 'How much light does your space get?',
    options: [
      { value: 'low', label: 'Very little — a room away from windows' },
      { value: 'indirect', label: 'Bright, but no direct sun' },
      { value: 'direct', label: 'Plenty of direct sunlight' },
    ],
  },
  {
    key: 'space',
    title: 'Where will the plant live?',
    options: [
      { value: 'Indoor', label: 'Inside the house' },
      { value: 'Outdoor', label: 'Balcony, terrace or garden' },
      { value: 'any', label: 'Either is fine' },
    ],
  },
  {
    key: 'experience',
    title: 'How experienced are you with plants?',
    options: [
      { value: 'beginner', label: 'Beginner — I forget watering sometimes' },
      { value: 'some', label: 'Some experience' },
      { value: 'expert', label: 'Experienced — I enjoy the challenge' },
    ],
  },
  {
    key: 'purpose',
    title: 'What matters most to you?',
    options: [
      { value: 'air', label: 'Cleaner air' },
      { value: 'flowers', label: 'Flowers and colour' },
      { value: 'easy', label: 'Lowest effort possible' },
    ],
  },
]

function scorePlant(plant, answers) {
  let score = 0
  const sun = plant.sunlight.toLowerCase()
  if (answers.light === 'low' && (sun.includes('low') || sun.includes('indirect'))) score += 3
  if (answers.light === 'indirect' && sun.includes('indirect')) score += 3
  if (answers.light === 'direct' && (sun.includes('direct') || sun.includes('full'))) score += 3
  if (answers.space !== 'any' && plant.category === answers.space) score += 3
  if (answers.space === 'Indoor' && plant.category === 'Air-Purifying') score += 2
  if (answers.experience === 'beginner' && plant.difficulty === 'Easy') score += 3
  if (answers.experience === 'some' && plant.difficulty !== 'Hard') score += 2
  if (answers.experience === 'expert') score += 1
  if (answers.purpose === 'air' && plant.category === 'Air-Purifying') score += 3
  if (answers.purpose === 'flowers' && plant.category === 'Flowering') score += 3
  if (answers.purpose === 'easy' && plant.difficulty === 'Easy') score += 2
  if ((plant.stock ?? 0) > 0) score += 1
  return score
}

export default function Finder() {
  const { plants } = usePlants()
  const { toggleSaved, isSaved } = useSaved()
  const [answers, setAnswers] = useState({})
  const [done, setDone] = useState(false)

  const complete = questions.every((question) => answers[question.key])

  const results = useMemo(() => {
    if (!done) return []
    return [...plants]
      .map((plant) => ({ plant, score: scorePlant(plant, answers) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.plant)
  }, [done, plants, answers])

  return (
    <main className="section page">
      <div className="section-heading section-heading-left">
        <span className="eyebrow">
          <Compass size={15} aria-hidden="true" /> Plant Finder
        </span>
        <h2>Answer 4 questions, meet your plant</h2>
        <p>Tell us about your space and habits — we will match you with the plants most likely to thrive with you.</p>
      </div>

      {!done ? (
        <div className="finder-quiz">
          {questions.map((question) => (
            <fieldset key={question.key} className="finder-question">
              <legend>{question.title}</legend>
              <div className="finder-options">
                {question.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`finder-option${answers[question.key] === option.value ? ' finder-option-active' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, [question.key]: option.value }))}
                    aria-pressed={answers[question.key] === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <button type="button" className="btn btn-primary" disabled={!complete} onClick={() => setDone(true)}>
            {complete ? 'Show my plants' : 'Answer all 4 questions'}
          </button>
        </div>
      ) : (
        <>
          <div className="card-grid">
            {results.map((plant) => (
              <PlantCard key={plant.id} plant={plant} isSaved={isSaved(plant.id)} onToggleSave={toggleSaved} />
            ))}
          </div>
          <div className="load-more-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setDone(false)
                setAnswers({})
              }}
            >
              <RotateCcw size={16} aria-hidden="true" /> Start again
            </button>
          </div>
        </>
      )}
    </main>
  )
}
