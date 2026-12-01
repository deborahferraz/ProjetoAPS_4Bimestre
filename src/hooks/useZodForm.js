import { useState } from 'react';

export function useZodForm(schema, initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const result = schema.safeParse(values);
    if (result.success) { setErrors({}); return result.data; }
    const fieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    setErrors(fieldErrors);
    return null;
  };

  return { values, errors, handleChange, validate };
}
