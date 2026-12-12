\# VisionCareAI



\## AI-Assisted Retinal Disease Detection System



VisionCareAI is an AI-assisted web application designed to analyze retinal/fundus images and provide predictions for four retinal disease classes:



\- Normal

\- Cataract

\- Glaucoma

\- Diabetic Retinopathy



The system combines a React frontend, FastAPI backend, and a trained EfficientNet-B0 deep learning model. It also provides image-quality validation and Grad-CAM explainability for model predictions.



\---



\## Features



\### AI-Based Retinal Image Classification



The backend uses a trained EfficientNet-B0 model for four-class retinal image classification.



Supported classes:



1\. Normal

2\. Cataract

3\. Glaucoma

4\. Diabetic Retinopathy



The model uses a final classification layer with four output classes.



\### Image Validation



Before running AI inference, uploaded images are validated for:



\- Valid image format

\- Minimum image resolution

\- Image sharpness

\- Brightness

\- Retinal/fundus-like visual characteristics



The system rejects images that are:



\- Too blurry

\- Too dark

\- Too bright or washed out

\- Not sufficiently retinal/fundus-like



This prevents unsuitable images from being directly passed to the classification model.



\### Grad-CAM Explainability



For valid retinal images, VisionCareAI generates a Grad-CAM heatmap using the final feature layer of the EfficientNet-B0 model.



The heatmap provides a visual indication of image regions that influenced the model prediction.



\### Patient Management



The application provides functionality for:



\- Patient registration

\- Patient information

\- Patient search

\- Patient analysis history

\- Recent analyses



\### Analysis Management



The system supports:



\- Retinal image upload

\- AI prediction

\- Prediction confidence

\- Prediction probability distribution

\- Grad-CAM visualization

\- Doctor notes



\### Reports



The application provides report-related functionality including:



\- Report generation

\- Report viewing

\- Report details

\- Grad-CAM inclusion in reports



\### Comparison



The frontend provides functionality for comparing analyses and displaying prediction and explainability information.



\### Firebase Integration



Firebase/Firestore is used by the backend for application data storage and related services.



Firebase credentials are kept outside Git using environment configuration and `.gitignore`.



\---



\## System Architecture



```text

&#x20;                        VisionCareAI

&#x20;                             |

&#x20;            +----------------+----------------+

&#x20;            |                                 |

&#x20;       React Frontend                    FastAPI Backend

&#x20;            |                                 |

&#x20;            |                         +-------+--------+

&#x20;            |                         |                |

&#x20;            |                    Image Validation   AI Model

&#x20;            |                         |                |

&#x20;            |                         |          EfficientNet-B0

&#x20;            |                         |                |

&#x20;            |                         |          Prediction

&#x20;            |                         |                |

&#x20;            |                         +----------+-----+

&#x20;            |                                    |

&#x20;            |                                Grad-CAM

&#x20;            |                                    |

&#x20;            +------------- API ------------------+

&#x20;                             |

&#x20;                        Firebase/

&#x20;                         Firestore

