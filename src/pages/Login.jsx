import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import { spring, StaggeredMotion } from 'react-motion';

import { loginSuccess } from '../slices/authSlice';
import API from '../api';

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const defaultStyles = [{ y: 14 }, { y: 14 }];
  const motionConfig = { stiffness: 190, damping: 24 };

  return (
    <section className='login-page'>
      <StaggeredMotion
        defaultStyles={defaultStyles}
        styles={(previousStyles) => [
          { y: spring(0, motionConfig) },
          { y: spring(previousStyles[0].y, motionConfig) }
        ]}
      >
        {(interpolatedStyles) => (
          <>
            <h2
              className='login-title'
              style={{ transform: `translateY(${interpolatedStyles[0].y}px)` }}
            >
              Loginnn
            </h2>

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
                <Form
                  className='login-form'
                  data-cy='login-form'
                  style={{ transform: `translateY(${interpolatedStyles[1].y}px)` }}
                >
                  <div className='form-field'>
                    <Field name='accountNumber' placeholder='Account Number' data-cy='account-number-input' />
                    <ErrorMessage name='accountNumber' component='div' className='field-error' />
                  </div>

                  <div className='form-field'>
                    <Field name='pin' type='password' placeholder='PIN' data-cy='pin-input' />
                    <ErrorMessage name='pin' component='div' className='field-error' />
                  </div>

                  <button className='login-button' type='submit' disabled={isSubmitting} data-cy='login-button'>Login</button>
                </Form>
              )}
            </Formik>
          </>
        )}
      </StaggeredMotion>
    </section>
  )
}

export default Login;
