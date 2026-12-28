pipeline {
    // Host agent: runs the Allure Jenkins plugin step (needs the Java that every Jenkins agent already has).
    agent any

    // Run every day at 06:00 (Paris time). Cron fields: minute hour day-of-month month day-of-week.
    triggers {
        cron('''TZ=Europe/Paris
0 6 * * *''')
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '30'))
    }

    environment {
        CI = 'true'
    }

    stages {
        stage('Test') {
            // Official Playwright image: browsers and system deps preinstalled.
            // Keep the tag in sync with @playwright/test in package.json.
            agent {
                docker {
                    image 'mcr.microsoft.com/playwright:v1.66.1-noble'
                    args '--ipc=host'
                    reuseNode true // same workspace as the host agent, so allure-results is visible in post
                }
            }
            steps {
                sh 'rm -rf allure-results'
                sh 'npm ci'
                // Reporters (list, html, junit, allure-playwright) come from playwright.config.ts.
                sh 'npx playwright test tests/shop.spec.ts'
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
            archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
            // Allure Jenkins plugin: adds "Allure Report" + history trend to the build page.
            allure includeProperties: false, results: [[path: 'allure-results']]
            script {
                def allureUrl = "${env.BUILD_URL}allure/"
                echo "Allure report: ${allureUrl}"
                currentBuild.description = "<a href='${allureUrl}'>Allure report</a>"
            }
        }
    }
}
