import { useState } from 'react';
import type { ArtistPayload } from '../types/artist';

type ArtistFormProps = {
  onSubmit: (payload: ArtistPayload) => Promise<void>;
};

export default function ArtistForm({ onSubmit }: ArtistFormProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({
      name: name.trim(),
      age: Number(age),
      gender: gender.trim()
    });
    setName('');
    setAge('');
    setGender('');
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Add Artist</h2>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label>
        Age
        <select value={age} onChange={(e) => setAge(e.target.value)} required>
          <option value="" disabled>Select age</option>
          {Array.from({ length: 120 }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <label>
        Gender
        <select value={gender} onChange={(e) => setGender(e.target.value)} required>
          <option value="" disabled>Select gender</option>
          <option value="Woman">Woman</option>
          <option value="Man">Man</option>
          <option value="Non-binary">Non-binary</option>
          <option value="Another gender">Another gender</option>
          <option value="Prefer not to say">Prefer not to say</option>
        </select>
      </label>
      <button type="submit">Create Artist</button>
    </form>
  );
}
