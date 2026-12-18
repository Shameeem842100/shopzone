pipeline {
    agent any

    environment {
        IMAGE_NAME  = 'your-dockerhub-user/shopzone'
        IMAGE_TAG   = "${env.BUILD_NUMBER}"
        REGISTRY_ID = 'dockerhub-credentials'   // Jenkins credentials ID
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate files') {
            steps {
                sh '''
                    test -f index.html
                    test -f style.css
                    test -f script.js
                    node --check script.js
                '''
            }
        }

        stage('Build Docker image') {
            steps {
                sh 'docker build -t $IMAGE_NAME:$IMAGE_TAG -t $IMAGE_NAME:latest .'
            }
        }

        stage('Push image') {
            steps {
                withCredentials([usernamePassword(credentialsId: env.REGISTRY_ID,
                                                  usernameVariable: 'DOCKER_USER',
                                                  passwordVariable: 'DOCKER_PASS')]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                        docker push $IMAGE_NAME:$IMAGE_TAG
                        docker push $IMAGE_NAME:latest
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker rm -f shopzone || true
                    docker run -d --name shopzone -p 8080:80 --restart unless-stopped $IMAGE_NAME:$IMAGE_TAG
                '''
            }
        }
    }

    post {
        success { echo "ShopZone ${IMAGE_TAG} deployed at http://<server-ip>:8080" }
        failure { echo 'Build failed. Check the console output.' }
        always  { sh 'docker logout || true' }
    }
}
