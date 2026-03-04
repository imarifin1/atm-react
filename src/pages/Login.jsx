import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ErrorMessage, Field, Form, Formik } from 'formik';

import { loginSuccess } from '../slices/authSlice';
import API from '../api';

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return (
    <>
      <h2>Loginnn</h2>

      <Formik
        initialValues={{
          accountNumber: '',
          pin: ''
        }}
        validate={(values) => {
          const errors = {};

          if (!values.accountNumber) {
            errors.accountNumber = 'Account number required';
          }

          if (!values.pin) {
            errors.pin = 'PIN required';
          }

          if (values.pin && values.pin.length < 4) {
            errors.pin = 'PIN must be 4 digits';
          }

          return errors;
        }}
        onSubmit={(async (values, { setSubmitting }) => {
          try {
            const res = await API.post('/login', values);

            dispatch(loginSuccess(res.data));
            navigate('/dashboard');
          } catch (err) {
            alert('Invalid credentials');
          }

          setSubmitting(false);
        })}
      >
        {({ isSubmitting }) => (
          <Form>
            <div>
              <Field name='accountNumber' placeholder='Account Number' />
              <ErrorMessage name='accountNumber' component='div' />
            </div>

            <div>
              <Field name='pin' type='password' placeholder='PIN' />
              <ErrorMessage name='pin' component='div' />
            </div>

            <button type='submit' disabled={isSubmitting}>Login</button>
          </Form>
        )}
      </Formik>
    </>
  )
}

export default Login;
