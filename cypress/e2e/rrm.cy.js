
function loginStudent() {
  cy.visit('/login');
  cy.get('#email').type('ana.maria@student.usv.ro');
  cy.get('#password').type('student123', { log: false });
  cy.contains('button', 'Conectare cu cont USV').click();
  cy.location('pathname').should('eq', '/dashboard');
}

describe('RRM - Teste automate E2E', () => {

  // TC-01 - Successful authentication
  it('TC-01 - Autentificare student cu succes', () => {
    loginStudent();

    cy.get('.topbar h2')
      .should('have.text', 'Dashboard');

    cy.get('.user-pill')
      .should('contain.text', 'Ana Maria')
      .and('contain.text', 'Student');
  });

  // TC-02 - Invalid institutional email
  it('TC-02 - Respingere email neinstitutional', () => {
    cy.visit('/login');

    cy.get('#email').type('test@gmail.com');
    cy.get('#password').type('student123', { log: false });

    cy.contains('button', 'Conectare cu cont USV').click();

    cy.get('.flash-msg.error')
      .should('contain.text', 'Acces permis doar cu email instituțional USV');

    cy.location('pathname').should('eq', '/login');
  });

  // TC-03 - Logout and access protection
  it('TC-03 - Deconectare si blocare acces fara sesiune', () => {
    loginStudent();

    cy.contains('a.nav-item', 'Deconectare').click();

    cy.get('.flash-msg.success')
      .should('contain.text', 'Te-ai deconectat cu succes.');

    cy.visit('/dashboard');

    cy.location('pathname').should('eq', '/login');
  });

  // TC-04 - Room catalog filtering
  it('TC-04 - Filtrare catalog pentru sali', () => {
    loginStudent();

    cy.contains('a.nav-item', 'Săli, stații & echipamente')
      .click();

    cy.get('select[name="type"]').select('sali');

    cy.location('search').should('include', 'type=sali');

    cy.get('.grid .res-card').should('have.length', 17);

    cy.contains('.res-card', 'C201 Laborator Electronică')
      .should('be.visible');
  });

  // TC-05 - Room workstation validation
  it('TC-05 - Vizualizare 16 statii ale unei sali', () => {
    loginStudent();

    cy.contains('a.nav-item', 'Săli, stații & echipamente')
      .click();

    cy.contains('.res-card', 'C201 Laborator Electronică')
      .within(() => {
        cy.contains('a', 'Detalii').click();
      });

    cy.location('pathname').should('eq', '/rooms/1');

    cy.get('.station-box').should('have.length', 16);

    cy.get('.station-box').first()
      .should('contain.text', 'Stația 1');
  });


  // TC-06 - Incorrect password
  it('TC-06 - Respingere autentificare cu parola gresita', () => {
    cy.visit('/login');

    cy.get('#email')
      .type('ana.maria@student.usv.ro');

    cy.get('#password')
      .type('parola_gresita', { log: false });

    cy.contains('button', 'Conectare cu cont USV')
      .click();

    cy.get('.flash-msg.error')
      .should('contain.text', 'Email sau parolă incorectă.');

    cy.location('pathname')
      .should('eq', '/login');
  });

  // TC-07 - Authenticated user redirection
  it('TC-07 - Redirectionare utilizator deja autentificat', () => {
    loginStudent();

    cy.visit('/login');

    cy.location('pathname')
      .should('eq', '/dashboard');

    cy.get('.user-pill')
      .should('contain.text', 'Ana Maria');
  });

  // TC-08 - Unauthorized administrator access
  it('TC-08 - Blocare acces student la panoul administratorului', () => {
    loginStudent();

    cy.contains('a.nav-item', 'Panou administrator')
      .should('not.exist');

    const adminPages = [
      '/admin/approvals',
      '/admin/reports',
      '/admin/resources'
    ];

    adminPages.forEach((page) => {
      cy.request({
        url: page,
        failOnStatusCode: false
      }).its('status').should('eq', 403);

      cy.visit(page, {
        failOnStatusCode: false
      });

      cy.get('.logo-badge')
        .should('have.text', '403');

      cy.get('.sub')
        .should('contain.text',
          'Nu ai permisiuni pentru această secțiune.');
    });
  });

  // TC-09 - Nonexistent room
  it('TC-09 - Accesare sala inexistenta', () => {
    loginStudent();

    cy.visit('/rooms/999999', {
      failOnStatusCode: false
    });

    cy.get('.logo-badge')
      .should('have.text', '404');

    cy.get('.sub')
      .should('contain.text',
        'Pagina solicitată nu a fost găsită.');

    cy.contains('a', 'Înapoi la pagina principală')
      .click();

    cy.get('.topbar h2')
      .should('have.text', 'Dashboard');
  });


});
