export default function signupValidation(value) {
    let error={};
    const email_pattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pass_pattern=/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])[a-zA-Z0-9\W_]{8,}$/;
    
    if(!email_pattern.test(value.email)){
        error.email="Use correct format of email!"

    }
    else{
        error.email="";
    }
    if(value.password?.toString().length<8){
        error.password="Minimun pass length is 8."
    }
    else if(!pass_pattern.test(value.password)){
         error.password="Password most contain one uppercase,lowercase,special character and digit."

     }
    else{
        error.password="";
    }
   if(value.password!=value.confirmPassword){
        error.confirmPassword="Both password should match";

    }
    else{
        error.confirmPassword="";
    }
  return error;
};

export function signinValidation(value) {
    let error={};
    const email_pattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
   if(!email_pattern.test(value.email)){
        error.email="Use correct format of email!"

    }
    else{
        error.email="";
    }
  return error;
};

export const resetPasswordValidation = (value) => {
    let error = {};
    const pass_pattern = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])[a-zA-Z0-9\W_]{8,}$/;
    
    if (!value.newPassword) {
        error.newPassword = "Password is required";
    } else if (value.newPassword.length < 8) {
        error.newPassword = "Minimum password length is 8";
    } else if (!pass_pattern.test(value.newPassword)) {
        error.newPassword = "Password must contain one uppercase, lowercase, special character and digit";
    } else {
        error.newPassword = "";
    }

    if (!value.confirmPassword) {
        error.confirmPassword = "Please confirm your password";
    } else if (value.newPassword !== value.confirmPassword) {
        error.confirmPassword = "Both passwords should match";
    } else {
        error.confirmPassword = "";
    }

    return error;
};